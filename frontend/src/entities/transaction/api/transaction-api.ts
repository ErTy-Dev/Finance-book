import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import type { 
  Transaction, 
  CreateTransactionData, 
  UpdateTransactionData, 
  TransactionFilters,
  TransactionListResponse,
  TransactionStats,
  CategoryStats,
  MonthlyStats
} from '../model/transaction-types';

// API для работы с транзакциями
export const transactionApi = {
  // Получить список транзакций с фильтрами и пагинацией
  getTransactions: (filters: TransactionFilters = {}, page: number = 1, limit: number = 20) => {
    const queryKey = [...queryKeys.transactions.list(filters as Record<string, unknown>), 'page', page, 'limit', limit] as (string | number | boolean | null | undefined)[];
    return QueryFactory.createQuery<TransactionListResponse>(
      queryKey,
      '/transactions',
      { ...filters, page, limit } as Record<string, unknown>
    )();
  },

  // Получить список транзакций с infinite scroll
  getInfiniteTransactions: (filters: TransactionFilters = {}, limit: number = 20) => {
    const queryKey = [...queryKeys.transactions.list(filters as Record<string, unknown>), 'infinite', 'limit', limit] as (string | number | boolean | null | undefined)[];
    return QueryFactory.createInfiniteQuery<TransactionListResponse>(
      queryKey,
      '/transactions',
      { ...filters, limit } as Record<string, unknown>
    )();
  },

  // Получить транзакцию по ID
  getTransaction: (id: string) => {
    const queryKey = [...queryKeys.transactions.detail(id)];
    return QueryFactory.createQuery<Transaction>(
      queryKey,
      `/transactions/${id}`
    )();
  },

  // Создать новую транзакцию
  createTransaction: () => {
    return QueryFactory.createMutationWithInvalidation<Transaction, CreateTransactionData>(
      '/transactions',
      'POST',
      [
        [...queryKeys.transactions.all],
        [...queryKeys.accounts.all]
      ]
    );
  },

  // Обновить транзакцию
  updateTransaction: () => {
    return QueryFactory.createMutationWithInvalidation<Transaction, UpdateTransactionData>(
      (data) => `/transactions/${data.id}`,
      'PUT',
      [
        [...queryKeys.transactions.all],
        [...queryKeys.accounts.all]
      ]
    );
  },

  // Удалить транзакцию
  deleteTransaction: () => {
    return QueryFactory.createMutationWithInvalidation<void, { id: string }>(
      (data) => `/transactions/${data.id}`,
      'DELETE',
      [
        [...queryKeys.transactions.all],
        [...queryKeys.accounts.all]
      ]
    );
  },

  // Получить статистику транзакций
  getTransactionStats: (filters: TransactionFilters = {}) => {
    const queryKey = [...queryKeys.transactions.all, 'stats', ...Object.entries(filters).flat()];
    return QueryFactory.createQuery<TransactionStats>(
      queryKey,
      '/transactions/stats',
      filters as Record<string, unknown>
    )();
  },

  // Получить статистику по категориям
  getCategoryStats: (filters: TransactionFilters = {}) => {
    const queryKey = [...queryKeys.transactions.all, 'category-stats', ...Object.entries(filters).flat()];
    return QueryFactory.createQuery<CategoryStats[]>(
      queryKey,
      '/transactions/category-stats',
      filters as Record<string, unknown>
    )();
  },

  // Получить месячную статистику
  getMonthlyStats: (year: number) => {
    const queryKey = [...queryKeys.transactions.all, 'monthly-stats', year];
    return QueryFactory.createQuery<MonthlyStats[]>(
      queryKey,
      '/transactions/monthly-stats',
      { year }
    )();
  },

  // Экспорт транзакций в PDF
  exportToPdf: () => {
    return QueryFactory.createMutation<void, TransactionFilters>(
      '/transactions/export/pdf',
      'POST'
    );
  },

  // Экспорт транзакций в Excel
  exportToExcel: () => {
    return QueryFactory.createMutation<void, TransactionFilters>(
      '/transactions/export/excel',
      'POST'
    );
  },
};

