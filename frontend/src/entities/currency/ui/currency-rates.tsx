import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/shared/components/ui/table';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '../model/currency-types';
import { currencyApi } from '../api/currency-api';

export const CurrencyRates = () => {
  const [baseCurrency, setBaseCurrency] = useState('RUB');
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>(['USD', 'EUR', 'KZT', 'KGS', 'CNY']);

  // Получаем курсы валют
  const { data: ratesData, isLoading, refetch } = currencyApi.getCurrentRates(baseCurrency)();

  const handleCurrencyToggle = (currency: string) => {
    setSelectedCurrencies(prev => 
      prev.includes(currency) 
        ? prev.filter(c => c !== currency)
        : [...prev, currency]
    );
  };

  const formatRate = (rate: number) => {
    return rate.toFixed(4);
  };

  const getCurrencyInfo = (code: string) => {
    return SUPPORTED_CURRENCIES.find(c => c.code === code);
  };

  const getRateChange = () => {
    // Моковые данные для демонстрации изменений
    const change = (Math.random() - 0.5) * 0.1;
    return {
      change: change,
      isPositive: change > 0,
    };
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Курсы валют</CardTitle>
          <CardDescription>Загрузка курсов...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Курсы валют</CardTitle>
            <CardDescription>
              Актуальные курсы валют к {getCurrencyInfo(baseCurrency)?.name}
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Select value={baseCurrency} onValueChange={setBaseCurrency}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.flag} {currency.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {ratesData ? (
          <div className="space-y-4">
            {/* Фильтр валют */}
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_CURRENCIES
                .filter(c => c.code !== baseCurrency)
                .map((currency) => (
                  <Badge
                    key={currency.code}
                    variant={selectedCurrencies.includes(currency.code) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleCurrencyToggle(currency.code)}
                  >
                    {currency.flag} {currency.code}
                  </Badge>
                ))}
            </div>

            {/* Таблица курсов */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Валюта</TableHead>
                  <TableHead>Курс</TableHead>
                  <TableHead>Изменение</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedCurrencies.map((currency) => {
                  const rate = ratesData.rates[currency];
                  const currencyInfo = getCurrencyInfo(currency);
                  const rateChange = getRateChange();

                  if (!rate || !currencyInfo) return null;

                  return (
                    <TableRow key={currency}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{currencyInfo.flag}</span>
                          <div>
                            <div className="font-medium">{currencyInfo.name}</div>
                            <div className="text-sm text-muted-foreground">{currency}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono">
                          {formatRate(rate)} {baseCurrency}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center space-x-1 ${
                          rateChange.isPositive ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {rateChange.isPositive ? (
                            <TrendingUp className="h-4 w-4" />
                          ) : (
                            <TrendingDown className="h-4 w-4" />
                          )}
                          <span className="text-sm">
                            {rateChange.isPositive ? '+' : ''}{(rateChange.change * 100).toFixed(2)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Информация об обновлении */}
            <div className="text-xs text-muted-foreground text-center">
              Курсы обновлены: {new Date(ratesData.date).toLocaleString('ru-RU')}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Не удалось загрузить курсы валют</p>
            <Button variant="outline" onClick={() => refetch()} className="mt-2">
              Попробовать снова
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

