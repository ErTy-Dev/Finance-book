import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для валютных операций
export const currencyLogger = {
	// Конвертация валют
	converted: (from: string, to: string, amount: number) =>
		logToHistory({
			type: 'currency:converted',
			title: 'Конвертация валют',
			details: `${amount} ${from} → ${to}`,
		}),
};
