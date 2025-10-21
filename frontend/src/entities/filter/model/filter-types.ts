// Типы для фильтрации
export interface TransactionFilters {
	// Фильтры по дате
	dateFrom?: string;
	dateTo?: string;
	dateRange?: 'today' | 'week' | 'month' | 'quarter' | 'year' | 'date' | 'custom';

	// Фильтры по типу операции
	type?: 'income' | 'expense' | 'transfer' | 'all';

	// Фильтры по категории
	categoryId?: string;
	categoryIds?: string[];

	// Фильтры по счету
	accountId?: string;
	accountIds?: string[];

	// Фильтры по сумме
	amountMin?: number;
	amountMax?: number;
	amountRange?: 'all' | 'small' | 'medium' | 'large' | 'very_large' | 'custom';

	// Фильтры по тегам
	tags?: string[];

	// Поиск по описанию
	search?: string;

	// Валюта счёта
	currency?: 'RUB' | 'USD' | 'EUR' | 'KZT' | 'KGS' | 'CNY';

	// Сортировка
	sortBy?: 'date' | 'amount' | 'description' | 'category';
	sortOrder?: 'asc' | 'desc';

	// Пагинация
	page?: number;
	limit?: number;
}

export interface FilterPreset {
	id: string;
	name: string;
	description?: string;
	filters: TransactionFilters;
	isDefault?: boolean;
	createdAt: string;
}

export interface DateRange {
	from: Date;
	to: Date;
	label: string;
}

export interface AmountRange {
	min: number;
	max: number;
	label: string;
}

// Предустановленные диапазоны дат
export const DATE_RANGES: Record<string, DateRange> = {
	today: {
		from: new Date(),
		to: new Date(),
		label: 'Сегодня',
	},
	week: {
		from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
		to: new Date(),
		label: 'Последние 7 дней',
	},
	month: {
		from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
		to: new Date(),
		label: 'Последние 30 дней',
	},
	quarter: {
		from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
		to: new Date(),
		label: 'Последние 3 месяца',
	},
	year: {
		from: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
		to: new Date(),
		label: 'Последний год',
	},
};

// Предустановленные диапазоны сумм
export const AMOUNT_RANGES: Record<string, AmountRange> = {
	all: {
		min: 0,
		max: Infinity,
		label: 'Любая сумма',
	},
	small: {
		min: 0,
		max: 1000,
		label: 'До 1,000 ₽',
	},
	medium: {
		min: 1000,
		max: 10000,
		label: '1,000 - 10,000 ₽',
	},
	large: {
		min: 10000,
		max: 100000,
		label: '10,000 - 100,000 ₽',
	},
	very_large: {
		min: 100000,
		max: Infinity,
		label: 'Свыше 100,000 ₽',
	},
};

// Опции сортировки
export const SORT_OPTIONS = [
	{ value: 'date-desc', label: 'Дата (новые сначала)', sortBy: 'date' as const, sortOrder: 'desc' as const },
	{ value: 'date-asc', label: 'Дата (старые сначала)', sortBy: 'date' as const, sortOrder: 'asc' as const },
	{ value: 'amount-desc', label: 'Сумма (по убыванию)', sortBy: 'amount' as const, sortOrder: 'desc' as const },
	{ value: 'amount-asc', label: 'Сумма (по возрастанию)', sortBy: 'amount' as const, sortOrder: 'asc' as const },
	{ value: 'description-asc', label: 'Описание (А-Я)', sortBy: 'description' as const, sortOrder: 'asc' as const },
	{ value: 'description-desc', label: 'Описание (Я-А)', sortBy: 'description' as const, sortOrder: 'desc' as const },
];
