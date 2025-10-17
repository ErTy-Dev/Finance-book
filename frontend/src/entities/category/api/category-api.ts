import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import type { 
  Category, 
  CreateCategoryData, 
  UpdateCategoryData,
  CategoryTree,
  CategoryStats
} from '../model/category-types';

// API для работы с категориями
export const categoryApi = {
  // Получить все категории
  getCategories: (type?: 'income' | 'expense', topOnly?: boolean) => {
    const params: Record<string, string | boolean> = {};
    if (type) params.type = type;
    if (topOnly) params.top = true;
    
    const queryKey = [...queryKeys.categories.all, ...Object.values(params)];
    return QueryFactory.createQuery<Category[]>(
      queryKey,
      '/categories',
      Object.keys(params).length > 0 ? params : undefined
    )();
  },

  // Получить категорию по ID
  getCategory: (id: string) => {
    const queryKey = [...queryKeys.categories.detail(id)];
    return QueryFactory.createQuery<Category>(
      queryKey,
      `/categories/${id}`
    )();
  },

  // Получить дерево категорий
  getCategoryTree: (type?: 'income' | 'expense') => {
    const queryKey = [...queryKeys.categories.all, 'tree', ...(type ? [type] : [])];
    return QueryFactory.createQuery<CategoryTree[]>(
      queryKey,
      '/categories/tree',
      type ? { type } : undefined
    )();
  },

  // Получить дочерние категории
  getChildCategories: (parentId: string) => {
    const queryKey = [...queryKeys.categories.list(parentId)];
    return QueryFactory.createQuery<Category[]>(
      queryKey,
      `/categories/${parentId}/children`
    )();
  },

  // Создать категорию
  createCategory: () => {
    return QueryFactory.createMutationWithInvalidation<Category, CreateCategoryData>(
      '/categories',
      'POST',
      [[...queryKeys.categories.all]]
    );
  },

  // Обновить категорию
  updateCategory: () => {
    return QueryFactory.createMutationWithInvalidation<Category, UpdateCategoryData>(
      (data) => `/categories/${data.id}`,
      'PUT',
      [[...queryKeys.categories.all]]
    );
  },

  // Удалить категорию
  deleteCategory: () => {
    return QueryFactory.createMutationWithInvalidation<void, { id: string }>(
      (data) => `/categories/${data.id}`,
      'DELETE',
      [[...queryKeys.categories.all]]
    );
  },

  // Получить статистику по категориям
  getCategoryStats: (filters?: { dateFrom?: string; dateTo?: string }) => {
    const queryKey = [...queryKeys.categories.all, 'stats', ...Object.entries(filters || {}).flat()];
    return QueryFactory.createQuery<CategoryStats[]>(
      queryKey,
      '/categories/stats',
      filters
    )();
  },
};

