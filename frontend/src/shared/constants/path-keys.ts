/**
 * Централизованное хранилище путей приложения
 * Используется для избежания дублирования путей в конфигурациях страниц
 */
export const PATH_KEYS = {
	// Основные страницы
	DASHBOARD: '/',
	TRANSACTIONS: '/transactions',
	CATEGORIES: '/categories',
	ACCOUNTS: '/accounts',
	CURRENCY: '/currency',
	ANALYTICS: '/analytics',
	HISTORY: '/history',
	SETTINGS: '/settings',

	// Аутентификация
	LOGIN: '/login',
	REGISTER: '/register',

	// Печать
	TRANSACTIONS_PRINT: '/transactions/print',
	ANALYTICS_PRINT: '/analytics/print',
} as const;

/**
 * Тип для всех путей
 */
export type PathKey = (typeof PATH_KEYS)[keyof typeof PATH_KEYS];
