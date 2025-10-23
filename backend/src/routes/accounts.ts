import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest, CreateAccountData } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get all accounts
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const userId = req.user!.id;
		const { type, isActive } = req.query as { type?: string; isActive?: string };

		const where: { userId: string; type?: string; isActive?: boolean } = { userId };
		if (type) where.type = type;
		if (isActive !== undefined) where.isActive = isActive === 'true';

		const accounts = await prisma.account.findMany({
			where,
			include: {
				_count: {
					select: {
						transactions: true,
					},
				},
			},
			orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
		});

		res.json({
			success: true,
			data: accounts,
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Get available currencies from user's accounts
router.get('/currencies', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const userId = req.user!.id;

		const currencies = await prisma.account.findMany({
			where: { userId },
			select: { currency: true },
			distinct: ['currency'],
			orderBy: { currency: 'asc' },
		});

		const currencyList = currencies.map(acc => acc.currency);

		res.json({
			success: true,
			data: currencyList,
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Get account by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;

		const account = await prisma.account.findFirst({
			where: {
				id,
				userId,
			},
			include: {
				transactions: {
					take: 10,
					orderBy: { date: 'desc' },
				},
			},
		});

		if (!account) {
			res.status(404).json({
				success: false,
				error: 'Account not found',
			});
			return;
		}

		res.json({
			success: true,
			data: account,
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Create account
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const userId = req.user!.id;
		const { name, type, balance, currency, description, color, icon, isActive }: CreateAccountData = req.body;

		if (!name || !type) {
			res.status(400).json({
				success: false,
				error: 'Name and type are required',
			});
			return;
		}

		const account = await prisma.account.create({
			data: {
				name,
				type,
				balance: balance ?? 0,
				currency: currency ?? 'RUB',
				description,
				color,
				icon,
				isActive: isActive ?? true,
				userId,
			},
		});

		res.status(201).json({
			success: true,
			data: account,
			message: 'Account created successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Update account
router.put('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;
		const updateData: Record<string, unknown> = req.body;

		// Check if account exists and belongs to user
		const existingAccount = await prisma.account.findFirst({
			where: {
				id,
				userId,
			},
		});

		if (!existingAccount) {
			res.status(404).json({
				success: false,
				error: 'Account not found',
			});
			return;
		}

		const account = await prisma.account.update({
			where: { id },
			data: updateData,
		});

		res.json({
			success: true,
			data: account,
			message: 'Account updated successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Update account balance
router.patch('/:id/balance', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;
		const { balance } = req.body;

		if (balance === undefined) {
			res.status(400).json({
				success: false,
				error: 'Balance is required',
			});
			return;
		}

		// Check if account exists and belongs to user
		const existingAccount = await prisma.account.findFirst({
			where: {
				id,
				userId,
			},
		});

		if (!existingAccount) {
			res.status(404).json({
				success: false,
				error: 'Account not found',
			});
			return;
		}

		const account = await prisma.account.update({
			where: { id },
			data: { balance: Number(balance) },
		});

		res.json({
			success: true,
			data: account,
			message: 'Account balance updated successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Toggle account active status
router.patch('/:id/toggle', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;

		// Check if account exists and belongs to user
		const existingAccount = await prisma.account.findFirst({
			where: {
				id,
				userId,
			},
		});

		if (!existingAccount) {
			res.status(404).json({
				success: false,
				error: 'Account not found',
			});
			return;
		}

		const account = await prisma.account.update({
			where: { id },
			data: { isActive: !existingAccount.isActive },
		});

		res.json({
			success: true,
			data: account,
			message: 'Account status updated successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Delete account
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;

		// Check if account exists and belongs to user
		const existingAccount = await prisma.account.findFirst({
			where: {
				id,
				userId,
			},
		});

		if (!existingAccount) {
			res.status(404).json({
				success: false,
				error: 'Account not found',
			});
			return;
		}

		// Check if account has transactions
		const transactionsCount = await prisma.transaction.count({
			where: { accountId: id },
		});

		if (transactionsCount > 0) {
			res.status(400).json({
				success: false,
				error: 'Cannot delete account with transactions',
			});
			return;
		}

		await prisma.account.delete({
			where: { id },
		});

		res.json({
			success: true,
			message: 'Account deleted successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Transfer between accounts
router.post('/transfer', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
	try {
		const userId = req.user!.id;
		const { fromAccountId, toAccountId, amount, description } = req.body;

		if (!fromAccountId || !toAccountId || !amount) {
			res.status(400).json({
				success: false,
				error: 'fromAccountId, toAccountId and amount are required',
			});
			return;
		}

		if (fromAccountId === toAccountId) {
			res.status(400).json({
				success: false,
				error: 'Cannot transfer to the same account',
			});
			return;
		}

		if (amount <= 0) {
			res.status(400).json({
				success: false,
				error: 'Amount must be greater than 0',
			});
			return;
		}

		// Check if both accounts exist and belong to user
		const fromAccount = await prisma.account.findFirst({
			where: { id: fromAccountId, userId },
		});

		const toAccount = await prisma.account.findFirst({
			where: { id: toAccountId, userId },
		});

		if (!fromAccount || !toAccount) {
			res.status(404).json({
				success: false,
				error: 'One or both accounts not found',
			});
			return;
		}

		// Check if from account has sufficient funds
		if (fromAccount.balance < amount) {
			res.status(400).json({
				success: false,
				error: 'Insufficient funds',
			});
			return;
		}

		// Check if currencies are different and get exchange rate
		let exchangeRate = 1;
		let convertedAmount = amount;

		if (fromAccount.currency !== toAccount.currency) {
			try {
				// Get exchange rate from external API
				const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromAccount.currency}`);
				const ratesData = (await response.json()) as { rates: Record<string, number> };

				exchangeRate = ratesData.rates[toAccount.currency];
				if (!exchangeRate) {
					return res.status(400).json({
						success: false,
						error: `Exchange rate not found for ${fromAccount.currency} to ${toAccount.currency}`,
					});
				}

				convertedAmount = amount * exchangeRate;
			} catch (apiError) {
				console.error('Exchange rate API error:', apiError);
				return res.status(500).json({
					success: false,
					error: 'Failed to fetch exchange rates for currency conversion',
				});
			}
		}

		// Perform transfer in transaction
		const result = await prisma.$transaction(async tx => {
			// Update from account (decrease balance)
			const updatedFromAccount = await tx.account.update({
				where: { id: fromAccountId },
				data: { balance: fromAccount.balance - amount },
			});

			// Update to account (increase balance with converted amount)
			const updatedToAccount = await tx.account.update({
				where: { id: toAccountId },
				data: { balance: toAccount.balance + convertedAmount },
			});

			// Create transfer category if it doesn't exist
			let transferCategory = await tx.category.findFirst({
				where: { name: 'Переводы', userId },
			});

			if (!transferCategory) {
				transferCategory = await tx.category.create({
					data: {
						name: 'Переводы',
						userId,
						parentId: null,
						type: 'expense',
					},
				});
			}

			// Create transaction records
			const fromTransaction = await tx.transaction.create({
				data: {
					userId,
					accountId: fromAccountId,
					categoryId: transferCategory.id,
					amount: -amount,
					description:
						description ||
						(fromAccount.currency !== toAccount.currency
							? `Перевод на счет "${toAccount.name}" (${amount} ${fromAccount.currency} → ${convertedAmount.toFixed(2)} ${
									toAccount.currency
							  }, курс: ${exchangeRate.toFixed(4)})`
							: `Перевод на счет "${toAccount.name}"`),
					type: 'expense',
					date: new Date(),
				},
			});

			const toTransaction = await tx.transaction.create({
				data: {
					userId,
					accountId: toAccountId,
					categoryId: transferCategory.id,
					amount: convertedAmount,
					description:
						description ||
						(fromAccount.currency !== toAccount.currency
							? `Перевод со счета "${fromAccount.name}" (${amount} ${fromAccount.currency} → ${convertedAmount.toFixed(2)} ${
									toAccount.currency
							  }, курс: ${exchangeRate.toFixed(4)})`
							: `Перевод со счета "${fromAccount.name}"`),
					type: 'income',
					date: new Date(),
				},
			});

			return {
				fromAccount: updatedFromAccount,
				toAccount: updatedToAccount,
				fromTransaction,
				toTransaction,
			};
		});

		res.json({
			success: true,
			data: {
				fromAccountId,
				toAccountId,
				amount,
				convertedAmount,
				exchangeRate,
				fromCurrency: fromAccount.currency,
				toCurrency: toAccount.currency,
				description,
				newFromBalance: result.fromAccount.balance,
				newToBalance: result.toAccount.balance,
				timestamp: new Date().toISOString(),
			},
			message:
				fromAccount.currency !== toAccount.currency
					? `Transfer completed successfully with currency conversion (${fromAccount.currency} → ${toAccount.currency})`
					: 'Transfer completed successfully',
		});
		return;
	} catch (error) {
		next(error);
		return;
	}
});

export default router;
