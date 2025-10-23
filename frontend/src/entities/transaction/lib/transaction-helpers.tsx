import { TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react';

/**
 * Получить иконку для типа транзакции
 */
export const getTransactionIcon = (type: string) => {
	switch (type) {
		case 'income':
			return <TrendingUp className="h-4 w-4 text-green-600" />;
		case 'expense':
			return <TrendingDown className="h-4 w-4 text-red-600" />;
		case 'transfer':
			return <ArrowLeftRight className="h-4 w-4 text-blue-600" />;
		default:
			return null;
	}
};

/**
 * Получить лейбл для типа транзакции
 */
export const getTransactionTypeLabel = (type: string) => {
	switch (type) {
		case 'income':
			return 'Доход';
		case 'expense':
			return 'Расход';
		case 'transfer':
			return 'Перевод';
		default:
			return type;
	}
};

/**
 * Получить цвет для типа транзакции
 */
export const getTransactionTypeColor = (type: string) => {
	switch (type) {
		case 'income':
			return 'bg-green-100 text-green-800';
		case 'expense':
			return 'bg-red-100 text-red-800';
		case 'transfer':
			return 'bg-blue-100 text-blue-800';
		default:
			return 'bg-gray-100 text-gray-800';
	}
};

/**
 * Форматировать сумму транзакции
 */
export const formatAmount = (amount: number, type: string, currency: string = 'RUB') => {
	const sign = type === 'income' ? '+' : type === 'expense' ? '-' : '';
	return `${sign}${Math.abs(amount).toLocaleString('ru-RU', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})} ${currency}`;
};
