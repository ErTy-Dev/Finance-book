import { Request } from 'express';
import { User } from '@prisma/client';

// Extend Express Request to include user
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Transaction filters
export interface TransactionFilters {
  type?: 'income' | 'expense' | 'transfer';
  dateFrom?: string;
  dateTo?: string;
  categoryId?: string;
  categoryIds?: string[];
  accountId?: string;
  accountIds?: string[];
  amountMin?: number;
  amountMax?: number;
  tags?: string[];
  search?: string;
}

// Category types
export interface CreateCategoryData {
  name: string;
  description?: string;
  type: 'income' | 'expense';
  parentId?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

// Account types
export interface CreateAccountData {
  name: string;
  type: 'cash' | 'card' | 'bank' | 'savings' | 'investment' | 'crypto' | 'other';
  balance?: number;
  currency?: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

// Goal types
export interface CreateGoalData {
  title: string;
  target: number;
  current?: number;
  deadline?: string;
  priority?: 'high' | 'medium' | 'low';
}

// Auth types
export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  token: string;
}

// File upload types
export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
}

// History types
export interface CreateHistoryData {
  type: string;
  title: string;
  details?: string;
  meta?: Record<string, unknown>;
}

// Query parameters
export interface TransactionQueryParams {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  categoryId?: string;
  categoryIds?: string | string[];
  accountId?: string;
  accountIds?: string | string[];
  amountMin?: string;
  amountMax?: string;
  search?: string;
  tags?: string | string[];
}

// Prisma where clause types
export interface TransactionWhereClause {
  userId: string;
  type?: string;
  categoryId?: string | { in: string[] };
  accountId?: string | { in: string[] };
  amount?: {
    gte?: number;
    lte?: number;
  };
  date?: {
    gte?: Date;
    lte?: Date;
  };
  description?: {
    contains: string;
    mode: 'insensitive';
  };
}

// Prisma orderBy clause
export interface TransactionOrderBy {
  [key: string]: 'asc' | 'desc';
}
