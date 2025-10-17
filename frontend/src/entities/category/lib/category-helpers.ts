import { getIconComponent, getFolderIconComponent } from '@/shared/lib/icon-utils';
import type { Category } from '../model/category-types';

/**
 * Хелперы для работы с категориями
 */

export const getCategoryTypeColor = (type: string) => {
  return type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
};

export const getCategoryTypeLabel = (type: string) => {
  return type === 'income' ? 'Доход' : 'Расход';
};

export const getCategoryStatusInfo = (isActive: boolean) => {
  return {
    isActive,
    label: isActive ? 'Активна' : 'Неактивна',
    colorClass: isActive ? 'text-green-600' : 'text-red-600'
  };
};

export const getCategoryStats = (category: Category) => {
  return {
    transactionCount: category._count?.transactions || 0,
    hasTransactions: (category._count?.transactions || 0) > 0
  };
};

export const isCategoryExpanded = (categoryId: string, expandedCategories: Set<string>): boolean => {
  return expandedCategories.has(categoryId);
};

export const hasCategoryChildren = (category: Category) => {
  return category.children && category.children.length > 0;
};

export const getCategoryIconComponent = (category: Category, hasChildren: boolean, isExpanded: boolean) => {
  if (hasChildren) {
    return getFolderIconComponent(isExpanded);
  }
  
  if (category.icon) {
    return getIconComponent(category.icon);
  }
  
  return null;
};
