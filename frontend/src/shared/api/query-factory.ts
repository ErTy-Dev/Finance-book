import { useQuery, useMutation, useQueryClient, useInfiniteQuery, type UseQueryOptions, type UseMutationOptions, type UseInfiniteQueryOptions } from '@tanstack/react-query';
import { apiFactory, type CustomResponse } from './base';

// Типы для query ключей
export type QueryKey = (string | number | boolean | null | undefined)[];

// Фабрика для создания React Query хуков
export class QueryFactory {
  // Создание query хука для GET запросов
  static createQuery<TData = unknown, TError = Error>(
    queryKey: QueryKey,
    url: string,
    params?: Record<string, unknown>,
    options?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>
  ) {
    return () => useQuery<TData, TError>({
      queryKey,
      queryFn: async () => {
        const response = await apiFactory.get<TData>(url, { params });
        return response.data;
      },
      ...options,
    });
  }

  // Создание mutation хука для POST/PUT/DELETE запросов
  static createMutation<TData = unknown, TVariables = unknown, TError = Error>(
    url: string,
    method: 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'POST',
    options?: UseMutationOptions<TData, TError, TVariables>
  ) {
    return () => useMutation<TData, TError, TVariables>({
      mutationFn: async (variables: TVariables) => {
        let response: CustomResponse<TData>;
        switch (method) {
          case 'POST':
            response = await apiFactory.post<TData>(url, variables);
            break;
          case 'PUT':
            response = await apiFactory.put<TData>(url, variables);
            break;
          case 'DELETE':
            response = await apiFactory.delete<TData>(url);
            break;
          case 'PATCH':
            response = await apiFactory.patch<TData>(url, variables);
            break;
          default:
            response = await apiFactory.post<TData>(url, variables);
        }
        return response.data;
      },
      ...options,
    });
  }

  // Создание query хука с автоматической инвалидацией
  static createQueryWithInvalidation<TData = unknown, TError = Error>(
    queryKey: QueryKey,
    url: string,
    params?: Record<string, unknown>,
    invalidateKeys?: QueryKey[],
    options?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>
  ) {
    return () => {
      const queryClient = useQueryClient();
      
      const query = useQuery<TData, TError>({
        queryKey,
        queryFn: async () => {
          const response = await apiFactory.get<TData>(url, { params });
          return response.data;
        },
        ...options,
      });

      // Функция для инвалидации связанных запросов
      const invalidate = () => {
        if (invalidateKeys) {
          invalidateKeys.forEach(key => {
            queryClient.invalidateQueries({ queryKey: key });
          });
        }
      };

      return {
        ...query,
        invalidate,
      };
    };
  }

  // Создание mutation с автоматической инвалидацией
  static createMutationWithInvalidation<TData = unknown, TVariables = unknown, TError = Error>(
    url: string | ((variables: TVariables) => string),
    method: 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'POST',
    invalidateKeys?: QueryKey[],
    options?: UseMutationOptions<TData, TError, TVariables>
  ) {
    return () => {
      const queryClient = useQueryClient();
      
      return useMutation<TData, TError, TVariables>({
        mutationFn: async (variables: TVariables) => {
          const finalUrl = typeof url === 'function' ? url(variables) : url;
          let response: CustomResponse<TData>;
          switch (method) {
            case 'POST':
              response = await apiFactory.post<TData>(finalUrl, variables);
              break;
            case 'PUT':
              response = await apiFactory.put<TData>(finalUrl, variables);
              break;
            case 'DELETE':
              response = await apiFactory.delete<TData>(finalUrl);
              break;
            case 'PATCH':
              response = await apiFactory.patch<TData>(finalUrl, variables);
              break;
            default:
              response = await apiFactory.post<TData>(finalUrl, variables);
          }
          return response.data;
        },
        onSuccess: (data, variables, context, mutation) => {
          // Инвалидация связанных запросов после успешной мутации
          if (invalidateKeys) {
            invalidateKeys.forEach(key => {
              queryClient.invalidateQueries({ queryKey: key });
            });
          }
          
          // Вызов пользовательского onSuccess если он есть
          if (options?.onSuccess) {
            options.onSuccess(data, variables, context, mutation);
          }
        },
        ...options,
      });
    };
  }

  // Создание query хука для пагинации
  static createPaginatedQuery<TData = unknown, TError = Error>(
    baseQueryKey: QueryKey,
    url: string,
    options?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>
  ) {
    return (page: number, limit: number = 10, params?: Record<string, unknown>) => {
      const queryKey = [...baseQueryKey, 'page', page, 'limit', limit, ...(params ? Object.entries(params).flat() : [])];
      
      return useQuery<TData, TError>({
        queryKey,
        queryFn: async () => {
          const response = await apiFactory.get<TData>(url, { params: { page, limit, ...params } });
          return response.data;
        },
        ...options,
      });
    };
  }

  // Создание query хука для бесконечного скролла
  static createInfiniteQuery<TData = unknown>(
    baseQueryKey: QueryKey,
    url: string,
    baseParams?: Record<string, unknown>,
    options?: Omit<UseInfiniteQueryOptions<TData>, 'queryKey' | 'queryFn' | 'getNextPageParam' | 'select'>
  ) {
    return () => {
      return useInfiniteQuery<TData>({
        queryKey: baseQueryKey,
        queryFn: async ({ pageParam = 1 }) => {
          const response = await apiFactory.get<TData>(url, { 
            params: { ...baseParams, page: pageParam } 
          });
          return response.data;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage: unknown) => {
          // Предполагаем, что API возвращает информацию о пагинации
          const pageData = lastPage as { pagination?: { totalPages?: number; page?: number } };
          if (pageData?.pagination?.page && pageData?.pagination?.totalPages) {
            const currentPage = pageData.pagination.page;
            const totalPages = pageData.pagination.totalPages;
            if (currentPage < totalPages) {
              return currentPage + 1;
            }
          }
          return undefined;
        },
        ...options,
      });
    };
  }
}

// Утилиты для работы с query ключами
export const queryKeys = {
  // Авторизация
  auth: {
    profile: ['auth', 'profile'] as const,
    login: ['auth', 'login'] as const,
    logout: ['auth', 'logout'] as const,
  },
  
  // Финансовые операции
  transactions: {
    all: ['transactions'] as const,
    list: (filters?: Record<string, unknown>) => ['transactions', 'list', ...(filters ? Object.entries(filters).flat() : [])] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },
  
  // Категории
  categories: {
    all: ['categories'] as const,
    list: (parentId?: string) => ['categories', 'list', ...(parentId ? [parentId] : [])] as const,
    detail: (id: string) => ['categories', 'detail', id] as const,
  },
  
  // Счета и кошельки
  accounts: {
    all: ['accounts'] as const,
    list: ['accounts', 'list'] as const,
    detail: (id: string) => ['accounts', 'detail', id] as const,
  },
  
  // Курсы валют
  currencies: {
    rates: ['currencies', 'rates'] as const,
    convert: (from: string, to: string, amount: number) => ['currencies', 'convert', from, to, amount] as const,
  },
  
  
  // Аналитика
  analytics: {
    expenses: (period: string) => ['analytics', 'expenses', period] as const,
    income: (period: string) => ['analytics', 'income', period] as const,
    balance: (period: string) => ['analytics', 'balance', period] as const,
  },
};
