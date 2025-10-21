import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для аналитики
export const analyticsLogger = {
	// Экспорт аналитики
	exportCompleted: (type: string, filters?: Record<string, any>) =>
		logToHistory({
			type: 'export:completed',
			title: 'Экспорт данных',
			details: `Экспорт ${type}`,
			meta: filters,
		}),
};
