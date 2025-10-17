import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Plus, TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react';
import { withErrorBoundary } from '@/shared/components/error-boundary';
import { transactionApi } from '@/entities/transaction/api/transaction-api';

const DashboardPageComponent = () => {
  // Получаем статистику транзакций
  const { data: transactionStats } = transactionApi.getTransactionStats();

  // Получаем последние транзакции
  const { data: recentTransactionsData } = transactionApi.getTransactions({}, 1, 5);

  // Формируем статистику
  const stats = [
    {
      title: 'Общий баланс',
      value: `₽ ${transactionStats?.balance?.toLocaleString() || '0'}`,
      change: '0%', // TODO: Добавить расчет изменений
      changeType: (transactionStats?.balance || 0) >= 0 ? 'positive' as const : 'negative' as const,
      icon: Wallet,
    },
    {
      title: 'Доходы за месяц',
      value: `₽ ${transactionStats?.totalIncome?.toLocaleString() || '0'}`,
      change: '0%', // TODO: Добавить расчет изменений
      changeType: 'positive' as const,
      icon: TrendingUp,
    },
    {
      title: 'Расходы за месяц',
      value: `₽ ${transactionStats?.totalExpense?.toLocaleString() || '0'}`,
      change: '0%', // TODO: Добавить расчет изменений
      changeType: 'negative' as const,
      icon: TrendingDown,
    },
    {
      title: 'Активные цели',
      value: '3', // TODO: Получить из API целей
      change: '1 новая',
      changeType: 'neutral' as const,
      icon: Target,
    },
  ];

  const recentTransactions = recentTransactionsData?.data?.slice(0, 4).map(t => ({
    id: t.id,
    description: t.description,
    amount: `${t.amount > 0 ? '+' : ''}${t.amount.toLocaleString()}`,
    type: t.type,
    date: t.date,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Главная</h1>
          <p className="text-muted-foreground">
            Обзор ваших финансов
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Добавить операцию
        </Button>
      </div>

      {/* Статистика */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={`text-xs ${
                  stat.changeType === 'positive' ? 'text-green-600' : 
                  stat.changeType === 'negative' ? 'text-red-600' : 
                  'text-muted-foreground'
                }`}>
                  {stat.change} с прошлого месяца
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Последние операции */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Последние операции</CardTitle>
            <CardDescription>
              Ваши недавние финансовые операции
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {transaction.description}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.date}
                    </p>
                  </div>
                  <div className={`font-medium ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.amount}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Быстрые действия */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
            <CardDescription>
              Часто используемые функции
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start">
              <Plus className="mr-2 h-4 w-4" />
              Добавить доход
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <TrendingDown className="mr-2 h-4 w-4" />
              Добавить расход
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Target className="mr-2 h-4 w-4" />
              Создать цель
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Wallet className="mr-2 h-4 w-4" />
              Управление счетами
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const DashboardPage = withErrorBoundary(DashboardPageComponent);

