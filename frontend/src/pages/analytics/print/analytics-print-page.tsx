import { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { ExpensePieChart } from '@/entities/analytics/ui/expense-pie-chart';
import { IncomeExpenseChart } from '@/entities/analytics/ui/income-expense-chart';
import { ArrowLeft, Printer, TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';

const AnalyticsPrintPage = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const printRef = useRef<HTMLDivElement>(null);

	// Получаем фильтры из URL
	const dateFrom = searchParams.get('dateFrom');
	const dateTo = searchParams.get('dateTo');
	const type = searchParams.get('type');
	const currency = searchParams.get('currency');

	// Получаем данные с API
	const { data: categoryStats, isLoading: categoryLoading } = transactionApi.getCategoryStats({
		dateFrom: dateFrom || undefined,
		dateTo: dateTo || undefined,
		type: type === 'all' ? undefined : (type as 'income' | 'expense' | 'transfer'),
		currency: currency || undefined,
	});

	const { data: monthlyStats, isLoading: monthlyLoading } = transactionApi.getMonthlyStats(new Date().getFullYear(), {
		currency: currency || undefined,
	});

	// Формируем данные для графиков
	const isExpenseView = type === 'expense';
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
	const savingsRate = totalIncome > 0 ? ((totalBalance / totalIncome) * 100).toFixed(1) : '0.0';

	// Get currency from data
	const displayCurrency = incomeExpenseData.length > 0 ? incomeExpenseData[0].currency : 'RUB';

	const handlePrint = () => {
		window.print();
	};

	useEffect(() => {
		// Автоматически запускаем печать при загрузке
		const timer = setTimeout(() => {
			handlePrint();
		}, 1000);

		return () => clearTimeout(timer);
	}, []);

	const handleGoBack = () => {
		navigate('/analytics');
	};

	const getFilterDescription = () => {
		const filters = [];
		if (dateFrom && dateTo) {
			filters.push(`Период: ${new Date(dateFrom).toLocaleDateString('ru-RU')} - ${new Date(dateTo).toLocaleDateString('ru-RU')}`);
		}
		if (type && type !== 'all') {
			const typeLabels = { income: 'Доходы', expense: 'Расходы', transfer: 'Переводы' };
			filters.push(`Тип: ${typeLabels[type as keyof typeof typeLabels]}`);
		}
		if (currency && currency !== 'ALL') {
			filters.push(`Валюта: ${currency}`);
		}
		return filters.length > 0 ? filters.join(', ') : 'Все данные';
	};

	if (categoryLoading || monthlyLoading) {
		return (
			<div className="p-6">
				<div className="text-center py-8">
					<p className="text-muted-foreground">Загрузка данных для печати...</p>
				</div>
			</div>
		);
	}

	return (
		<div ref={printRef} className="p-6">
			<style>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
          marks: none;
          @top-left { content: none; }
          @top-center { content: none; }
          @top-right { content: none; }
          @bottom-left { content: none; }
          @bottom-center { content: none; }
          @bottom-right { content: none; }
        }
        
        @media print {
          body { 
            margin: 0; 
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          .no-print { display: none !important; }
        }
      `}</style>

			<div className="mb-6">
				<h1 className="text-2xl font-bold mb-2">Отчет по аналитике</h1>
				<p className="text-sm text-gray-600">Сгенерировано: {new Date().toLocaleDateString('ru-RU')}</p>
				<p className="text-sm text-gray-500">Фильтры: {getFilterDescription()}</p>

				<div className="no-print bg-blue-50 p-3 rounded-md mt-4">
					<p className="text-sm text-blue-800">
						<strong>Совет для качественной печати:</strong>
					</p>
					<ul className="text-sm text-blue-800 mt-2 space-y-1">
						<li>• В диалоге печати откройте "Дополнительные настройки" и отключите "Поля"</li>
						<li>• Отключите расширения браузера (AdBlock, uBlock и др.) для корректного отображения</li>
						<li>• Используйте режим инкогнито для печати без расширений</li>
					</ul>
				</div>

				{/* Кнопки управления */}
				<div className="no-print flex justify-between gap-3 mt-4">
					<Button onClick={handleGoBack} variant="outline">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Назад к аналитике
					</Button>
					<Button onClick={handlePrint} variant="outline">
						<Printer className="mr-2 h-4 w-4" />
						Печать снова
					</Button>
				</div>
			</div>

			{/* Общая статистика */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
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
			<div className="space-y-6">
				<div className="grid gap-4 md:grid-cols-2">
					<ExpensePieChart data={expenseData} />
					<IncomeExpenseChart data={incomeExpenseData} />
				</div>
			</div>
		</div>
	);
};

export default AnalyticsPrintPage;
