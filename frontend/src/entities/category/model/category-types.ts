// Типы для категорий
export interface Category {
  id: string;
  name: string;
  description?: string;
  type: 'income' | 'expense';
  parentId?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Дочерние категории (загружаются отдельно)
  children: Category[];
  // Счетчик транзакций
  _count?: {
    transactions: number;
  };
}

export interface CreateCategoryData {
  name: string;
  description?: string;
  type: 'income' | 'expense';
  parentId?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> {
  id: string;
}

export interface CategoryTree {
  id: string;
  name: string;
  type: 'income' | 'expense';
  children: CategoryTree[];
  level: number;
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  transactionCount: number;
  children?: CategoryStats[];
}

