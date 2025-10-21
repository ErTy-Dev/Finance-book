import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для транзакций
export const transactionLogger = {
	// Создание транзакции
	created: (amount: number, description: string) =>
		logToHistory({
			type: 'transaction:created',
			title: 'Создана транзакция',
			details: `${description} - ${amount}`,
		}),

	// Обновление транзакции
	updated: (amount: number, description: string) =>
		logToHistory({
			type: 'transaction:updated',
			title: 'Обновлена транзакция',
			details: `${description} - ${amount}`,
		}),

	// Удаление транзакции
	deleted: (description: string) =>
		logToHistory({
			type: 'transaction:deleted',
			title: 'Удалена транзакция',
			details: description,
		}),

	// Экспорт транзакций
	exportCompleted: (type: string, filters?: Record<string, any>) =>
		logToHistory({
			type: 'export:completed',
			title: 'Экспорт данных',
			details: `Экспорт ${type}`,
			meta: filters,
		}),
};
