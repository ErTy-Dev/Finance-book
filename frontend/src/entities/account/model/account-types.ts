export type AccountType = 'cash' | 'card' | 'bank' | 'savings' | 'investment' | 'crypto' | 'other';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountData {
  name: string;
  type: AccountType;
  balance?: number;
  currency?: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

export interface UpdateAccountData extends Partial<CreateAccountData> {
  id: string;
}

export interface AccountBalance {
  accountId: string;
  balance: number;
  currency: string;
  lastUpdated: string;
}

// Предустановленные типы счетов
export const ACCOUNT_TYPES = [
  { value: 'cash', label: 'Наличные', icon: 'banknote' },
  { value: 'card', label: 'Банковская карта', icon: 'credit-card' },
  { value: 'bank', label: 'Банковский счет', icon: 'building' },
  { value: 'savings', label: 'Сбережения', icon: 'piggy-bank' },
  { value: 'investment', label: 'Инвестиции', icon: 'trending-up' },
  { value: 'crypto', label: 'Криптовалюта', icon: 'bitcoin' },
  { value: 'other', label: 'Другое', icon: 'wallet' },
];

// Цвета для счетов
export const ACCOUNT_COLORS = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#84CC16', // lime
];

// Валюты
export const CURRENCIES = [
  { code: 'RUB', name: 'Российский рубль', symbol: '₽' },
  { code: 'USD', name: 'Доллар США', symbol: '$' },
  { code: 'EUR', name: 'Евро', symbol: '€' },
  { code: 'KGS', name: 'Киргизский сом', symbol: 'с' },
  { code: 'KZT', name: 'Казахстанский тенге', symbol: '₸' },
  { code: 'CNY', name: 'Китайский юань', symbol: '¥' },
];

