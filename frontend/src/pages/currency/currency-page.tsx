import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { CurrencyConverter } from '@/entities/currency/ui/currency-converter';
import { CurrencyRates } from '@/entities/currency/ui/currency-rates';
import { TrendingUp, Calculator, BarChart3 } from 'lucide-react';
import { withErrorBoundary } from '@/shared/components/error-boundary';

const CurrencyPageComponent = () => {
  const [conversionHistory, setConversionHistory] = useState<Array<{
    from: string;
    to: string;
    amount: number;
    convertedAmount: number;
    rate: number;
    timestamp: string;
  }>>([]);

  const handleConversion = (result: {
    from: string;
    to: string;
    amount: number;
    convertedAmount: number;
    rate: number;
  }) => {
    const newEntry = {
      ...result,
      timestamp: new Date().toLocaleString('ru-RU'),
    };
    setConversionHistory(prev => [newEntry, ...prev.slice(0, 9)]); // Храним последние 10 конвертаций
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Валюты</h1>
        <p className="text-muted-foreground">
          Курсы валют и конвертация
        </p>
      </div>

      <Tabs defaultValue="converter" className="space-y-4">
        <TabsList>
          <TabsTrigger value="converter">
            <Calculator className="mr-2 h-4 w-4" />
            Конвертер
          </TabsTrigger>
          <TabsTrigger value="rates">
            <TrendingUp className="mr-2 h-4 w-4" />
            Курсы
          </TabsTrigger>
          <TabsTrigger value="history">
            <BarChart3 className="mr-2 h-4 w-4" />
            История
          </TabsTrigger>
        </TabsList>

        <TabsContent value="converter" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <CurrencyConverter onConvert={handleConversion} />
            
            {/* Быстрые конвертации */}
            <Card>
              <CardHeader>
                <CardTitle>Быстрые конвертации</CardTitle>
                <CardDescription>
                  Популярные валютные пары
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                    <span>1 USD = 95.50 RUB</span>
                    <span className="text-green-600 text-sm">+0.5%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                    <span>1 EUR = 103.20 RUB</span>
                    <span className="text-red-600 text-sm">-0.3%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                    <span>1 KZT = 0.21 RUB</span>
                    <span className="text-green-600 text-sm">+0.1%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                    <span>1 KGS = 1.05 RUB</span>
                    <span className="text-gray-600 text-sm">0.0%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rates" className="space-y-4">
          <CurrencyRates />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>История конвертаций</CardTitle>
              <CardDescription>
                Ваши последние конвертации валют
              </CardDescription>
            </CardHeader>
            <CardContent>
              {conversionHistory.length > 0 ? (
                <div className="space-y-2">
                  {conversionHistory.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border rounded-md">
                      <div>
                        <div className="font-medium">
                          {entry.amount.toLocaleString('ru-RU')} {entry.from} → {entry.convertedAmount.toLocaleString('ru-RU', { 
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2 
                          })} {entry.to}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Курс: {entry.rate.toFixed(4)} • {entry.timestamp}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calculator className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground mt-4">История конвертаций пуста</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Выполните конвертацию валют, чтобы увидеть историю
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export const CurrencyPage = withErrorBoundary(CurrencyPageComponent);

