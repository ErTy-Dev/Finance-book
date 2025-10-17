import type { AttachmentCategory } from '@/entities/attachment/model/attachment-types';

// Типы для финансовых операций
export interface Transaction {
  id: string;
  amount: number;
  description: string;
  type: 'income' | 'expense' | 'transfer';
  categoryId: string;
  accountId: string;
  userId: string;
  date: string;
  tags?: string[];
  attachments?: TransactionAttachment[];
  createdAt: string;
  updatedAt: string;
  // Связанные объекты (включаются через include)
  category?: {
    id: string;
    name: string;
    type: 'income' | 'expense';
    color?: string;
    icon?: string;
  };
  account?: {
    id: string;
    name: string;
    type: string;
    balance: number;
    currency: string;
  };
}

export interface TransactionAttachment {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  category: AttachmentCategory;
  url: string;
  downloadUrl: string;
  userId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTransactionData {
  amount: number;
  description: string;
  type: 'income' | 'expense' | 'transfer';
  categoryId: string;
  accountId: string;
  date: string;
  tags?: string[];
  attachmentIds?: string[];
}

// Тип для формы транзакции (содержит attachments для отображения)
export interface TransactionFormData extends Omit<CreateTransactionData, 'attachmentIds'> {
  attachments?: TransactionAttachment[];
}

export interface UpdateTransactionData extends Partial<CreateTransactionData> {
  id: string;
}

export interface TransactionFilters {
  type?: 'income' | 'expense' | 'transfer';
  categoryId?: string;
  accountId?: string;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  tags?: string[];
  search?: string;
}

export interface TransactionListResponse {
  list: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Типы для статистики
export interface TransactionStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  averageTransaction: number;
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

