import express from 'express';
import axios from 'axios';
import { authenticateToken } from '../middleware/auth';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Все методы валют требуют авторизации
router.use(authenticateToken);

// Бесплатный API для получения курсов валют
const EXCHANGE_API_BASE = 'https://api.exchangerate-api.com/v4/latest';
const FALLBACK_API_BASE = 'https://api.fxratesapi.com/latest';

// Кэш для хранения курсов валют
let currencyCache: {
	data: any;
	timestamp: number;
} | null = null;

// Получить курсы валют
router.get('/rates', async (req, res) => {
	try {
		const { base = 'RUB' } = req.query;

		let ratesData;

		try {
			// Пробуем основной API
			const response = await axios.get(`${EXCHANGE_API_BASE}/${base}`, {
				timeout: 10000,
			});
			console.log(response.data);
			ratesData = response.data;
		} catch (error) {
			console.log('Primary API failed, trying fallback...');

			try {
				// Пробуем резервный API
				const response = await axios.get(`${FALLBACK_API_BASE}`, {
					timeout: 10000,
					params: { base },
				});
				ratesData = response.data;
			} catch (fallbackError) {
				console.error('Both APIs failed:', fallbackError);
			}
		}

		// Обновляем кэш
		currencyCache = {
			data: ratesData,
			timestamp: Date.now(),
		};

		return res.json({
			success: true,
			data: {
				base: ratesData.base,
				date: ratesData.date,
				rates: ratesData.rates,
			},
		});
	} catch (error) {
		console.error('Currency rates error:', error);
		return res.status(500).json({
			success: false,
			error: 'Failed to fetch currency rates',
		});
	}
});

// Конвертировать валюту на счете
router.post('/convert', authenticateToken, async (req, res) => {
	try {
		const { accountId, amount, fromCurrency, toCurrency } = req.body;
		const userId = (req as any).user?.id;

		if (!accountId || !amount || !fromCurrency || !toCurrency) {
			return res.status(400).json({
				success: false,
				error: 'Missing required fields',
			});
		}

		// Проверяем, что сумма больше 0
		if (amount <= 0) {
			return res.status(400).json({
				success: false,
				error: 'Amount must be greater than 0',
			});
		}

		// Проверяем, что счет принадлежит пользователю
		const account = await prisma.account.findFirst({
			where: {
				id: accountId,
				userId: userId,
			},
		});

		if (!account) {
			return res.status(404).json({
				success: false,
				error: 'Account not found or access denied',
			});
		}

		// Проверяем, что на счете достаточно средств
		if (account.balance < amount) {
			return res.status(400).json({
				success: false,
				error: 'Insufficient funds',
			});
		}

		// Получаем курсы валют
		let rate: number;
		try {
			const response = await axios.get(`${EXCHANGE_API_BASE}/${fromCurrency}`, {
				timeout: 10000,
			});

			const rates = response.data.rates;
			rate = rates[toCurrency];

			if (!rate) {
				return res.status(400).json({
					success: false,
					error: 'Currency not supported',
				});
			}
		} catch (apiError) {
			console.error('Currency API error:', apiError);
			return res.status(500).json({
				success: false,
				error: 'Failed to fetch exchange rates',
			});
		}

		const convertedAmount = amount * rate;

		// Выполняем транзакцию в базе данных
		let result;
		try {
			result = await prisma.$transaction(async tx => {
				// Обновляем баланс и валюту счета
				const updatedAccount = await tx.account.update({
					where: { id: accountId },
					data: {
						balance: account.balance - amount + convertedAmount, // Вычисляем новый баланс
						currency: toCurrency, // Меняем валюту счета
					},
				});

				// Находим или создаем категорию для конвертации валют
				let currencyCategory = await tx.category.findFirst({
					where: {
						name: 'Конвертация валют',
						userId: userId,
					},
				});

				if (!currencyCategory) {
					currencyCategory = await tx.category.create({
						data: {
							name: 'Конвертация валют',
							userId: userId,
							parentId: null,
							type: 'expense',
						},
					});
				}

				// Создаем одну запись транзакции для конвертации
				const transaction = await tx.transaction.create({
					data: {
						userId: userId,
						accountId: accountId,
						categoryId: currencyCategory.id,
						amount: convertedAmount - amount, // Разница между конвертированной и исходной суммой
						description: `Конвертация валют: ${amount} ${fromCurrency} → ${convertedAmount.toFixed(
							2
						)} ${toCurrency} (валюта счета изменена на ${toCurrency})`,
						type: convertedAmount > amount ? 'income' : 'expense',
						date: new Date(),
					},
				});

				return {
					account: updatedAccount,
					transaction,
				};
			});
		} catch (transactionError) {
			console.error('Database transaction error:', transactionError);
			return res.status(500).json({
				success: false,
				error: 'Failed to process currency conversion',
			});
		}

		return res.json({
			success: true,
			data: {
				accountId,
				fromCurrency,
				toCurrency,
				amount,
				convertedAmount,
				rate,
				timestamp: new Date().toISOString(),
				status: 'completed',
				newBalance: result.account.balance,
			},
		});
	} catch (error) {
		console.error('Currency conversion error:', error);
		return res.status(500).json({
			success: false,
			error: 'Failed to convert currency',
		});
	}
});

export default router;
