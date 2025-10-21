import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для категорий
export const categoryLogger = {
	// Создание категории
	created: (name: string, type: string) =>
		logToHistory({
			type: 'category:created',
			title: 'Создана категория',
			details: `${name} (${type})`,
		}),

	// Обновление категории
	updated: (name: string) =>
		logToHistory({
			type: 'category:updated',
			title: 'Обновлена категория',
			details: name,
		}),

	// Удаление категории
	deleted: (name: string) =>
		logToHistory({
			type: 'category:deleted',
			title: 'Удалена категория',
			details: name,
		}),
};
