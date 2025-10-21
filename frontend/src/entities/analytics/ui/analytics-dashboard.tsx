import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { ExpensePieChart } from './expense-pie-chart';
import { IncomeExpenseChart } from './income-expense-chart';
import { AnalyticsDashboardSkeleton } from './analytics-dashboard-skeleton';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { accountApi } from '@/entities/account/api/account-api';
import { exportToPDF } from '@/shared/lib/pdf-export';
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, Calendar, Filter, X, Download } from 'lucide-react';
import { analyticsLogger } from '@/entities/analytics/lib/analytics-logger';

export const AnalyticsDashboard = () => {
	const [selectedPeriod, setSelectedPeriod] = useState('6months');
	const [selectedCategory, setSelectedCategory] = useState('all');
	const [selectedCurrency, setSelectedCurrency] = useState<string>('ALL');
	const [customDateFrom, setCustomDateFrom] = useState('');
	const [customDateTo, setCustomDateTo] = useState('');
	const [useCustomDate, setUseCustomDate] = useState(false);

	// Получаем доступные валюты
	const { data: availableCurrencies = [] } = accountApi.getCurrencies();

	// Вычисляем фильтры на основе выбранного периода или пользовательских дат
	const getDateFilters = () => {
		if (useCustomDate && customDateFrom && customDateTo) {
			return { dateFrom: customDateFrom, dateTo: customDateTo };
		}

		if (useCustomDate) return {};

		const now = new Date();

		switch (selectedPeriod) {
			case '1month':
				const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
				return { dateFrom: oneMonthAgo.toISOString().split('T')[0], dateTo: now.toISOString().split('T')[0] };
			case '3months':
				const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
				return { dateFrom: threeMonthsAgo.toISOString().split('T')[0], dateTo: now.toISOString().split('T')[0] };
			case '6months':
				const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
				return { dateFrom: sixMonthsAgo.toISOString().split('T')[0], dateTo: now.toISOString().split('T')[0] };
			case '1year':
				const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
				return { dateFrom: oneYearAgo.toISOString().split('T')[0], dateTo: now.toISOString().split('T')[0] };
			case 'all':
			default:
				return {};
		}
	};

	const dateFilters = getDateFilters();
	const typeFilter = selectedCategory === 'all' ? undefined : (selectedCategory as 'income' | 'expense' | 'transfer');
	const currencyFilter = selectedCurrency === 'ALL' ? undefined : selectedCurrency;

	// Получаем данные с API с фильтрами
	const {
		data: categoryStats,
		isLoading: categoryLoading,
		error: categoryError,
	} = transactionApi.getCategoryStats({ ...dateFilters, type: typeFilter, currency: currencyFilter });
	const {
		data: monthlyStats,
		isLoading: monthlyLoading,
		error: monthlyError,
	} = transactionApi.getMonthlyStats(new Date().getFullYear(), { currency: currencyFilter });

	// Показываем скелетон при загрузке
	if (categoryLoading || monthlyLoading) {
		return <AnalyticsDashboardSkeleton />;
	}

	// Формируем данные для графиков
	const isExpenseView = typeFilter === 'expense';
	const expenseData =
		categoryStats
			?.map(stat => ({
				name: stat.categoryName,
				value: isExpenseView ? Math.abs(stat.totalAmount) : stat.totalAmount,
				color: stat.color || '#3B82F6',
				percentage: stat.percentage || 0,
				currency: stat.currency,
			}))
			.filter(item => item.value > 0) || [];

	const incomeExpenseData =
		monthlyStats?.map(stat => ({
			month: stat.month,
			monthName: stat.monthName,
			income: stat.income,
			expense: stat.expense,
			balance: stat.balance,
			currency: stat.currency,
		})) || [];

	const totalIncome = incomeExpenseData.reduce((sum, item) => sum + item.income, 0);
	const totalExpense = incomeExpenseData.reduce((sum, item) => sum + item.expense, 0);
	const totalBalance = totalIncome - totalExpense;
	const savingsRate = ((totalBalance / totalIncome) * 100).toFixed(1);

	// Get currency from data
	const displayCurrency = incomeExpenseData.length > 0 ? incomeExpenseData[0].currency : 'RUB';

	const handlePeriodChange = (period: string) => {
		setSelectedPeriod(period);
		setUseCustomDate(false);
	};

	const handleCategoryChange = (category: string) => {
		setSelectedCategory(category);
	};

	const handleCurrencyChange = (cur: string) => {
		setSelectedCurrency(cur);
	};

	const handleCustomDateToggle = () => {
		setUseCustomDate(!useCustomDate);
		if (!useCustomDate) {
			setSelectedPeriod('custom');
		}
	};

	const handleCustomDateApply = () => {
		if (customDateFrom && customDateTo) {
			// Данные автоматически обновятся через React Query
		}
	};

	const handleClearCustomDate = () => {
		setCustomDateFrom('');
		setCustomDateTo('');
		setUseCustomDate(false);
		setSelectedPeriod('6months');
	};

	const handleExportPdf = async () => {
		console.log('Exporting PDF...');
		exportToPDF('/analytics/print', {
			...dateFilters,
			type: typeFilter,
			currency: currencyFilter,
		});

		// Логируем в историю
		analyticsLogger.exportCompleted('Analytics PDF', {
			...dateFilters,
			type: typeFilter,
			currency: currencyFilter,
		});
	};

	return (
		<div className="space-y-6">
			{/* Фильтры */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center">
							<Filter className="mr-2 h-5 w-5" />
							Фильтры аналитики
						</CardTitle>
						<Button onClick={handleExportPdf} variant="outline" size="sm">
							<Download className="mr-2 h-4 w-4" />
							Экспорт PDF
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* Период и категория */}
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
										<SelectItem value="expense">Расходы</SelectItem>
										<SelectItem value="income">Доходы</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Валюта */}
							<div className="flex items-center space-x-2">
								<span className="text-sm font-medium">Валюта:</span>
								<Select value={selectedCurrency} onValueChange={handleCurrencyChange}>
									<SelectTrigger className="w-32">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="ALL">Все</SelectItem>
										{availableCurrencies.map(currency => (
											<SelectItem key={currency} value={currency}>
												{currency}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Пользовательский диапазон дат */}
						<div className="border-t pt-4">
							<div className="flex items-center space-x-4">
								<Button variant={useCustomDate ? 'default' : 'outline'} size="sm" onClick={handleCustomDateToggle}>
									<Calendar className="h-4 w-4 mr-2" />
									Пользовательский диапазон
								</Button>

								{useCustomDate && (
									<Button variant="ghost" size="sm" onClick={handleClearCustomDate}>
										<X className="h-4 w-4" />
									</Button>
								)}
							</div>

							{useCustomDate && (
								<div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
									<div className="space-y-2">
										<Label htmlFor="dateFrom">От даты</Label>
										<Input id="dateFrom" type="date" value={customDateFrom} onChange={e => setCustomDateFrom(e.target.value)} />
									</div>
									<div className="space-y-2">
										<Label htmlFor="dateTo">До даты</Label>
										<Input id="dateTo" type="date" value={customDateTo} onChange={e => setCustomDateTo(e.target.value)} />
									</div>
									<div className="flex items-end">
										<Button onClick={handleCustomDateApply} disabled={!customDateFrom || !customDateTo}>
											Применить
										</Button>
									</div>
								</div>
							)}
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Индикаторы ошибок */}
			{(categoryError || monthlyError) && (
				<Card>
					<CardContent className="pt-6">
						<div className="text-center py-4">
							<p className="text-red-600">Ошибка загрузки данных аналитики</p>
							<p className="text-sm text-muted-foreground mt-2">{categoryError?.message || monthlyError?.message}</p>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Общая статистика */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Общий доход</CardTitle>
						<TrendingUp className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{totalIncome.toLocaleString('ru-RU')} {displayCurrency}
						</div>
						<p className="text-xs text-muted-foreground">+12.5% с прошлого периода</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Общие расходы</CardTitle>
						<TrendingDown className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{totalExpense.toLocaleString('ru-RU')} {displayCurrency}
						</div>
						<p className="text-xs text-muted-foreground">+8.2% с прошлого периода</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Баланс</CardTitle>
						<DollarSign className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{totalBalance.toLocaleString('ru-RU')} {displayCurrency}
						</div>
						<p className="text-xs text-muted-foreground">{savingsRate}% от дохода</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Коэффициент экономии</CardTitle>
						<BarChart3 className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{savingsRate}%</div>
						<p className="text-xs text-muted-foreground">Отличный результат!</p>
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
					<IncomeExpenseChart data={incomeExpenseData} title="Финансовые тренды" description="Анализ динамики доходов и расходов" />
				</TabsContent>
			</Tabs>
		</div>
	);
};
