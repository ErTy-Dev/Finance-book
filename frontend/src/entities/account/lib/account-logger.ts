import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для счетов
export const accountLogger = {
	// Создание счета
	created: (name: string, type: string) =>
		logToHistory({
			type: 'account:created',
			title: 'Создан счет',
			details: `${name} (${type})`,
		}),

	// Обновление счета
	updated: (name: string) =>
		logToHistory({
			type: 'account:updated',
			title: 'Обновлен счет',
			details: name,
		}),

	// Удаление счета
	deleted: (name: string) =>
		logToHistory({
			type: 'account:deleted',
			title: 'Удален счет',
			details: name,
		}),

	// Перевод между счетами
	transferCompleted: (from: string, to: string, amount: number) =>
		logToHistory({
			type: 'transfer:completed',
			title: 'Перевод выполнен',
			details: `${amount} с ${from} на ${to}`,
		}),
};
