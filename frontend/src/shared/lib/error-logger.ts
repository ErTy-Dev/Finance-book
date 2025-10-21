import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для ошибок
export const errorLogger = {
	// Ошибка в приложении
	errorOccurred: (error: Error, context?: string) =>
		logToHistory({
			type: 'error:occurred',
			title: 'Произошла ошибка',
			details: error.message,
			meta: {
				context,
				stack: error.stack,
				timestamp: new Date().toISOString(),
			},
		}),
};
