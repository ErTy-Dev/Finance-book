import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import type { Account, CreateAccountData, UpdateAccountData } from '../model/account-types';

// API для работы со счетами
export const accountApi = {
	// Получить все счета
	getAccounts: () => {
		const queryKey = [...queryKeys.accounts.all];
		return QueryFactory.createQuery<Account[]>(queryKey, '/accounts')();
	},

	// Получить доступные валюты
	getCurrencies: () => {
		const queryKey = [...queryKeys.accounts.all, 'currencies'];
		return QueryFactory.createQuery<string[]>(queryKey, '/accounts/currencies')();
	},

	// Получить счет по ID
	getAccount: (id: string) => {
		const queryKey = [...queryKeys.accounts.detail(id)];
		return QueryFactory.createQuery<Account>(queryKey, `/accounts/${id}`)();
	},

	// Создать счет
	createAccount: () => {
		return QueryFactory.createMutationWithInvalidation<Account, CreateAccountData>('/accounts', 'POST', [[...queryKeys.accounts.all]]);
	},

	// Обновить счет
	updateAccount: () => {
		return QueryFactory.createMutationWithInvalidation<Account, UpdateAccountData>(data => `/accounts/${data.id}`, 'PUT', [
			[...queryKeys.accounts.all],
		]);
	},

	// Удалить счет
	deleteAccount: () => {
		return QueryFactory.createMutationWithInvalidation<void, { id: string }>(data => `/accounts/${data.id}`, 'DELETE', [
			[...queryKeys.accounts.all],
		]);
	},

	// Обновить баланс счета
	updateAccountBalance: () => {
		return QueryFactory.createMutationWithInvalidation<Account, { id: string; balance: number }>(
			data => `/accounts/${data.id}/balance`,
			'PATCH',
			[[...queryKeys.accounts.all]]
		);
	},

	// Переключить активность счета
	toggleAccountActive: () => {
		return QueryFactory.createMutationWithInvalidation<Account, { id: string }>(data => `/accounts/${data.id}/toggle`, 'PATCH', [
			[...queryKeys.accounts.all],
		]);
	},

	// Перевод между счетами
	transferBetweenAccounts: () => {
		return QueryFactory.createMutationWithInvalidation<
			{
				fromAccountId: string;
				toAccountId: string;
				amount: number;
				convertedAmount: number;
				exchangeRate: number;
				fromCurrency: string;
				toCurrency: string;
				description?: string;
				newFromBalance: number;
				newToBalance: number;
				timestamp: string;
			},
			{
				fromAccountId: string;
				toAccountId: string;
				amount: number;
				description?: string;
			}
		>('/accounts/transfer', 'POST', [[...queryKeys.accounts.all], [...queryKeys.transactions.all]]);
	},
};
