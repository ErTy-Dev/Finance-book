import { QueryFactory, queryKeys } from '@/shared/api/query-factory';
import type { 
  CurrencyRates, 
  ConvertRequest, 
  ConvertResponse,
  CurrencyHistory
} from '../model/currency-types';

// API для работы с валютами
export const currencyApi = {
  // Получить текущие курсы валют
  getCurrentRates: (baseCurrency: string = 'RUB') => {
    const queryKey = [...queryKeys.currencies.rates, baseCurrency];
    return QueryFactory.createQuery<CurrencyRates>(
      queryKey,
      '/currency/rates',
      { base: baseCurrency },
      {
        staleTime: 5 * 60 * 1000, // 5 минут
        refetchInterval: 5 * 60 * 1000, // Обновление каждые 5 минут
      }
    );
  },

  // Конвертировать валюту
  convertCurrency: () => {
    return QueryFactory.createMutation<ConvertResponse, ConvertRequest>(
      '/currency/convert',
      'POST'
    );
  },

  // Получить историю курсов
  getCurrencyHistory: (baseCurrency: string, days: number = 30) => {
    const queryKey = [...queryKeys.currencies.rates, 'history', baseCurrency, days];
    return QueryFactory.createQuery<CurrencyHistory[]>(
      queryKey,

      '/currency/history',
      { base: baseCurrency, days }
    );
  },

  // Получить курс между двумя валютами
  getExchangeRate: (from: string, to: string) => {
    const queryKey = [...queryKeys.currencies.convert(from, to, 1)];
    return QueryFactory.createQuery<{ rate: number; timestamp: string }>(
      queryKey,
      '/currency/rate',
      { from, to }
    );
  },
};

