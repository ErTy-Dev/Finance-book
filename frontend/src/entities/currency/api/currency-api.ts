import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import type { CurrencyRates } from '../model/currency-types';

// API для работы с валютами
export const currencyApi = {
	// Получить текущие курсы валют
	getCurrentRates: (baseCurrency: string = 'RUB') => {
		const queryKey = [...queryKeys.currencies.rates, baseCurrency];
		return QueryFactory.createQuery<CurrencyRates>(
			queryKey,
			'/currency/rates',
			{ base: baseCurrency },
			{
				staleTime: 5 * 60 * 1000, // 5 минут
				refetchInterval: 5 * 60 * 1000, // Обновление каждые 5 минут
			}
		);
	},

	// Конвертировать валюту на счете
	convertCurrency: () => {
		return QueryFactory.createMutationWithInvalidation<
			{
				accountId: string;
				fromCurrency: string;
				toCurrency: string;
				amount: number;
				convertedAmount: number;
				rate: number;
				timestamp: string;
				status: string;
				newBalance: number;
			},
			{
				accountId: string;
				amount: number;
				fromCurrency: string;
				toCurrency: string;
			}
		>('/currency/convert', 'POST', [
			[...queryKeys.accounts.all], // Инвалидируем список счетов
			[...queryKeys.transactions.all], // Инвалидируем список транзакций
		]);
	},
};
