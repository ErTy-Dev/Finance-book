// Типы для валют
export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

export interface ExchangeRate {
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

export interface ConvertRequest {
  from: string;
  to: string;
  amount: number;
}

export interface ConvertResponse {
  from: string;
  to: string;
  amount: number;
  convertedAmount: number;
  rate: number;
  timestamp: string;
}

export interface CurrencyHistory {
  date: string;
  rates: Record<string, number>;
}

// Поддерживаемые валюты
export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', name: 'Доллар США', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', name: 'Евро', symbol: '€', flag: '🇪🇺' },
  { code: 'RUB', name: 'Российский рубль', symbol: '₽', flag: '🇷🇺' },
  { code: 'KZT', name: 'Казахстанский тенге', symbol: '₸', flag: '🇰🇿' },
  { code: 'KGS', name: 'Киргизский сом', symbol: 'с', flag: '🇰🇬' },
  { code: 'CNY', name: 'Китайский юань', symbol: '¥', flag: '🇨🇳' },
];

// Основная валюта пользователя
export const DEFAULT_CURRENCY = 'RUB';

