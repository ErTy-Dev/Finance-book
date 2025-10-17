import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { ExpensePieChart } from './expense-pie-chart';
import { IncomeExpenseChart } from './income-expense-chart';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { useQuery } from '@tanstack/react-query';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart, 
  BarChart3,
  Calendar,
  Filter
} from 'lucide-react';

interface AnalyticsDashboardProps {
  onPeriodChange?: (period: string) => void;
  onCategoryFilter?: (category: string) => void;
}

export const AnalyticsDashboard = ({ 
  onPeriodChange,
  onCategoryFilter 
}: AnalyticsDashboardProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState('6months');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Получаем данные с API
  const { data: categoryStats, isLoading: categoryStatsLoading } = useQuery(
    transactionApi.getCategoryStats()
  );

  const { data: monthlyStats, isLoading: monthlyStatsLoading } = useQuery(
    transactionApi.getMonthlyStats(new Date().getFullYear())
  );

  // Формируем данные для графиков
  const expenseData = categoryStats?.map(stat => ({
    name: stat.categoryName,
    value: stat.totalAmount,
    color: stat.color || '#3B82F6',
    percentage: stat.percentage || 0
  })) || [];

  const incomeExpenseData = monthlyStats?.map(stat => ({
    month: stat.month,
    income: stat.income,
    expense: stat.expense,
    balance: stat.balance
  })) || [];

  const totalIncome = incomeExpenseData.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = incomeExpenseData.reduce((sum, item) => sum + item.expense, 0);
  const totalBalance = totalIncome - totalExpense;
  const savingsRate = ((totalBalance / totalIncome) * 100).toFixed(1);

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    if (onPeriodChange) {
      onPeriodChange(period);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (onCategoryFilter) {
      onCategoryFilter(category);
    }
  };

  return (
    <div className="space-y-6">
      {/* Фильтры */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Фильтры аналитики
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-medium">Период:</span>
              <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1month">1 месяц</SelectItem>
                  <SelectItem value="3months">3 месяца</SelectItem>
                  <SelectItem value="6months">6 месяцев</SelectItem>
                  <SelectItem value="1year">1 год</SelectItem>
                  <SelectItem value="all">Все время</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <PieChart className="h-4 w-4" />
              <span className="text-sm font-medium">Категория:</span>
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  <SelectItem value="expenses">Расходы</SelectItem>
                  <SelectItem value="income">Доходы</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Общая статистика */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общий доход</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₽ {totalIncome.toLocaleString('ru-RU')}
            </div>
            <p className="text-xs text-muted-foreground">
              +12.5% с прошлого периода
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общие расходы</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₽ {totalExpense.toLocaleString('ru-RU')}
            </div>
            <p className="text-xs text-muted-foreground">
              +8.2% с прошлого периода
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Баланс</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              ₽ {totalBalance.toLocaleString('ru-RU')}
            </div>
            <p className="text-xs text-muted-foreground">
              {savingsRate}% от дохода
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Коэффициент экономии</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {savingsRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              Отличный результат!
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Графики */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Обзор</TabsTrigger>
          <TabsTrigger value="expenses">Расходы</TabsTrigger>
          <TabsTrigger value="trends">Тренды</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <ExpensePieChart data={expenseData} />
            <IncomeExpenseChart data={incomeExpenseData} />
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <ExpensePieChart 
            data={expenseData} 
            title="Детальный анализ расходов"
            description="Подробное распределение ваших расходов по категориям"
          />
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <IncomeExpenseChart 
            data={incomeExpenseData}
            title="Финансовые тренды"
            description="Анализ динамики доходов и расходов"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

