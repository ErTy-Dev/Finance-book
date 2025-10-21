// Типы для валют
export interface Currency {
	code: string;
	name: string;
	symbol: string;
	flag: string;
}

export interface ExchangeRateInfo {
	from: string;
	to: string;
	rate: number;
	timestamp: string;
}

export interface CurrencyRates {
	base: string;
	date: string;
	rates: Record<string, number>;
}

// Поддерживаемые валюты
export const SUPPORTED_CURRENCIES: Currency[] = [
	{ code: 'USD', name: 'Доллар США', symbol: '$', flag: '🇺🇸' },
	{ code: 'EUR', name: 'Евро', symbol: '€', flag: '🇪🇺' },
	{ code: 'GBP', name: 'Британский фунт', symbol: '£', flag: '🇬🇧' },
	{ code: 'JPY', name: 'Японская иена', symbol: '¥', flag: '🇯🇵' },
	{ code: 'CHF', name: 'Швейцарский франк', symbol: 'Fr', flag: '🇨🇭' },
	{ code: 'CAD', name: 'Канадский доллар', symbol: 'C$', flag: '🇨🇦' },
	{ code: 'AUD', name: 'Австралийский доллар', symbol: 'A$', flag: '🇦🇺' },
	{ code: 'NZD', name: 'Новозеландский доллар', symbol: 'NZ$', flag: '🇳🇿' },
	{ code: 'SEK', name: 'Шведская крона', symbol: 'kr', flag: '🇸🇪' },
	{ code: 'NOK', name: 'Норвежская крона', symbol: 'kr', flag: '🇳🇴' },
	{ code: 'DKK', name: 'Датская крона', symbol: 'kr', flag: '🇩🇰' },
	{ code: 'PLN', name: 'Польский злотый', symbol: 'zł', flag: '🇵🇱' },
	{ code: 'CZK', name: 'Чешская крона', symbol: 'Kč', flag: '🇨🇿' },
	{ code: 'HUF', name: 'Венгерский форинт', symbol: 'Ft', flag: '🇭🇺' },
	{ code: 'TRY', name: 'Турецкая лира', symbol: '₺', flag: '🇹🇷' },
	{ code: 'RUB', name: 'Российский рубль', symbol: '₽', flag: '🇷🇺' },
	{ code: 'KZT', name: 'Казахстанский тенге', symbol: '₸', flag: '🇰🇿' },
	{ code: 'KGS', name: 'Киргизский сом', symbol: 'с', flag: '🇰🇬' },
	{ code: 'UZS', name: 'Узбекский сум', symbol: 'сўм', flag: '🇺🇿' },
	{ code: 'TJS', name: 'Таджикский сомони', symbol: 'SM', flag: '🇹🇯' },
	{ code: 'CNY', name: 'Китайский юань', symbol: '¥', flag: '🇨🇳' },
	{ code: 'KRW', name: 'Южнокорейская вона', symbol: '₩', flag: '🇰🇷' },
	{ code: 'SGD', name: 'Сингапурский доллар', symbol: 'S$', flag: '🇸🇬' },
	{ code: 'HKD', name: 'Гонконгский доллар', symbol: 'HK$', flag: '🇭🇰' },
	{ code: 'INR', name: 'Индийская рупия', symbol: '₹', flag: '🇮🇳' },
	{ code: 'BRL', name: 'Бразильский реал', symbol: 'R$', flag: '🇧🇷' },
	{ code: 'MXN', name: 'Мексиканское песо', symbol: '$', flag: '🇲🇽' },
	{ code: 'ZAR', name: 'Южноафриканский рэнд', symbol: 'R', flag: '🇿🇦' },
];

// Основная валюта пользователя
export const DEFAULT_CURRENCY = 'RUB';
