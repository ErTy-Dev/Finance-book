import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { ArrowUpDown } from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '../model/currency-types';
import { currencyApi } from '../api/currency-api';

interface CurrencyConverterProps {
  onConvert?: (result: { from: string; to: string; amount: number; convertedAmount: number; rate: number }) => void;
}

export const CurrencyConverter = ({ onConvert }: CurrencyConverterProps) => {
  const [fromCurrency, setFromCurrency] = useState('RUB');
  const [toCurrency, setToCurrency] = useState('USD');
  const [amount, setAmount] = useState<number>(1);
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [rate, setRate] = useState<number>(0);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  // Получаем курс валют
  const { data: ratesData, isLoading: ratesLoading } = currencyApi.getCurrentRates(fromCurrency)();

  // Конвертируем валюту при изменении параметров
  useEffect(() => {
    if (ratesData && ratesData.rates[toCurrency]) {
      const currentRate = ratesData.rates[toCurrency];
      const converted = amount * currentRate;
      setConvertedAmount(converted);
      setRate(currentRate);
      setLastUpdate(new Date(ratesData.date).toLocaleString('ru-RU'));
    }
  }, [fromCurrency, toCurrency, amount, ratesData]);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleConvert = () => {
    if (onConvert) {
      onConvert({
        from: fromCurrency,
        to: toCurrency,
        amount,
        convertedAmount,
        rate,
      });
    }
  };

  const formatAmount = (value: number, currency: string) => {
    const currencyInfo = SUPPORTED_CURRENCIES.find(c => c.code === currency);
    return `${currencyInfo?.symbol || currency} ${value.toLocaleString('ru-RU', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    })}`;
  };

  const getCurrencyName = (code: string) => {
    const currency = SUPPORTED_CURRENCIES.find(c => c.code === code);
    return currency ? `${currency.flag} ${currency.name}` : code;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Конвертер валют</CardTitle>
        <CardDescription>
          Конвертируйте валюты по актуальным курсам
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Ввод суммы */}
        <div className="space-y-2">
          <Label htmlFor="amount">Сумма</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            placeholder="Введите сумму"
          />
        </div>

        {/* Выбор валют */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Из валюты</Label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {getCurrencyName(currency.code)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>В валюту</Label>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {getCurrencyName(currency.code)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Кнопка обмена */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSwapCurrencies}
            className="rounded-full"
          >
            <ArrowUpDown className="h-4 w-4" />
          </Button>
        </div>

        {/* Результат конвертации */}
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold">
              {formatAmount(convertedAmount, toCurrency)}
            </div>
            <div className="text-sm text-muted-foreground">
              по курсу {rate.toFixed(4)}
            </div>
          </div>

          {lastUpdate && (
            <div className="text-xs text-muted-foreground text-center">
              Обновлено: {lastUpdate}
            </div>
          )}

          {/* Кнопка конвертации */}
          <Button 
            onClick={handleConvert}
            className="w-full"
            disabled={ratesLoading}
          >
            {ratesLoading ? 'Конвертация...' : 'Конвертировать'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

