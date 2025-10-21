import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import { apiFactory } from '@/shared/api/base';
import type { HistoryEntry, CreateHistoryEntryData } from '../model/history-types';

// API для работы с историей
export const historyApi = {
	// Получить список записей истории с фильтрами и пагинацией
	getHistoryEntries: (filters: { type?: string; search?: string } = {}, page: number = 1, limit: number = 50) => {
		const queryKey = [...queryKeys.history.list(filters as Record<string, unknown>), 'page', page, 'limit', limit] as (
			| string
			| number
			| boolean
			| null
			| undefined
		)[];
		return QueryFactory.createQuery<{
			entries: HistoryEntry[];
			pagination: {
				page: number;
				limit: number;
				total: number;
				totalPages: number;
			};
		}>(queryKey, '/history', { ...filters, page, limit } as Record<string, unknown>)();
	},

	// Создать новую запись истории
	createHistoryEntry: () => {
		return QueryFactory.createMutationWithInvalidation<HistoryEntry, CreateHistoryEntryData>('/history', 'POST', [[...queryKeys.history.all]]);
	},

	// Удалить запись истории
	deleteHistoryEntry: () => {
		return QueryFactory.createMutationWithInvalidation<void, { id: string }>(data => `/history/${data.id}`, 'DELETE', [
			[...queryKeys.history.all],
		]);
	},

	// Очистить всю историю
	clearHistory: () => {
		return QueryFactory.createMutationWithInvalidation<void, void>('/history', 'DELETE', [[...queryKeys.history.all]]);
	},
};

// Прямой API для создания записи истории (без React Query)
export const historyApiService = {
	// Создать запись истории
	async createHistoryEntry(entry: CreateHistoryEntryData): Promise<HistoryEntry> {
		const response = await apiFactory.post<HistoryEntry>('/history', entry);
		return response.data;
	},
};
