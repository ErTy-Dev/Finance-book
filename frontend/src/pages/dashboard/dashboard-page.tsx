import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Plus, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { accountApi } from '@/entities/account/api/account-api';
import { PATH_KEYS } from '@/shared/constants/path-keys';
import { useNavigate } from 'react-router-dom';
import DashboardPageSkeleton from './dashboard-page-skeleton';
import ErrorState from '@/shared/components/error-state';
import type { Transaction } from '@/entities/transaction/model/transaction-types';

const DashboardPageComponent = () => {
	const navigate = useNavigate();

	// Получаем аккаунты для определения основной валюты
	const { data: accountsData, isLoading: accountsLoading, error: accountsError } = accountApi.getAccounts();

	// Определяем основную валюту (первый аккаунт или RUB по умолчанию)
	const primaryCurrency = accountsData?.[0]?.currency || 'RUB';

	// Получаем статистику транзакций с указанием валюты
	const { data: transactionStats, isLoading: statsLoading, error: statsError } = transactionApi.getTransactionStats({ currency: primaryCurrency });

	// Получаем последние транзакции
	const { data: recentTransactionsData, isLoading: transactionsLoading, error: transactionsError } = transactionApi.getTransactions({}, 1, 5);

	// Проверяем, идет ли загрузка
	const isLoading = accountsLoading || statsLoading || transactionsLoading;

	// Проверяем наличие ошибок
	const hasError = accountsError || statsError || transactionsError;
	const errorMessage = accountsError?.message || statsError?.message || transactionsError?.message || 'Произошла ошибка при загрузке данных';

	// Показываем skeleton во время загрузки
	if (isLoading) {
		return <DashboardPageSkeleton />;
	}

	// Показываем ошибку при наличии
	if (hasError) {
		return <ErrorState error={errorMessage} onRetry={() => window.location.reload()} />;
	}

	// Используем валюту из статистики или fallback
	const displayCurrency = transactionStats?.currency || primaryCurrency;

	// Формируем статистику
	const stats = [
		{
			title: 'Общий баланс',
			value: `${displayCurrency} ${transactionStats?.balance?.toLocaleString() || '0'}`,
			change: '',
			changeType: (transactionStats?.balance || 0) >= 0 ? ('positive' as const) : ('negative' as const),
			icon: Wallet,
		},
		{
			title: 'Доходы за месяц',
			value: `${displayCurrency} ${transactionStats?.totalIncome?.toLocaleString() || '0'}`,
			change: '',
			changeType: 'positive' as const,
			icon: TrendingUp,
		},
		{
			title: 'Расходы за месяц',
			value: `${displayCurrency} ${transactionStats?.totalExpense?.toLocaleString() || '0'}`,
			change: '',
			changeType: 'negative' as const,
			icon: TrendingDown,
		},
	];

	const recentTransactions =
		recentTransactionsData?.list.slice(0, 4).map((t: Transaction) => ({
			id: t.id,
			description: t.description,
			amount: t.amount,
			currency: t.account?.currency || displayCurrency,
			type: t.type,
			date: new Date(t.date).toLocaleDateString('ru-RU', {
				day: '2-digit',
				month: '2-digit',
				year: 'numeric',
			}),
		})) || [];

	return (
		<div className="space-y-8 animate-fade-in">
			{/* Header with gradient background */}
			<div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8 text-white glow">
				<div className="absolute inset-0 bg-black/10"></div>
				<div className="relative">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-4xl font-bold tracking-tight text-shadow-lg">Добро пожаловать!</h1>
							<p className="mt-2 text-lg text-indigo-100 text-shadow">Обзор ваших финансов и статистика</p>
						</div>
						<Button
							onClick={() => navigate(PATH_KEYS.TRANSACTIONS)}
							className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:border-white/50 interactive focus-ring"
							size="lg"
						>
							<Plus className="mr-2 h-5 w-5" />
							Добавить операцию
						</Button>
					</div>
				</div>
			</div>

			{/* Статистика */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{stats.map((stat, index) => {
					const Icon = stat.icon;
					const gradientClasses = ['from-emerald-400 to-teal-500', 'from-blue-400 to-indigo-500', 'from-rose-400 to-pink-500'];

					return (
						<Card
							key={stat.title}
							className="group card-hover border-0 overflow-hidden animate-scale-in"
							style={{ animationDelay: `${index * 0.1}s` }}
						>
							<div className={`h-2 bg-gradient-to-r ${gradientClasses[index]}`}></div>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
								<CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
								<div className={`p-2 rounded-lg bg-gradient-to-r ${gradientClasses[index]} text-white interactive`}>
									<Icon className="h-4 w-4" />
								</div>
							</CardHeader>
							<CardContent className="pt-0">
								<div className="text-3xl font-bold text-gray-900 mb-2 text-shadow">{stat.value}</div>
								{stat.change && (
									<p
										className={`text-sm font-medium ${
											stat.changeType === 'positive'
												? 'text-green-600'
												: stat.changeType === 'negative'
												? 'text-red-600'
												: 'text-gray-500'
										}`}
									>
										{stat.change} с прошлого месяца
									</p>
								)}
							</CardContent>
						</Card>
					);
				})}
			</div>

			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
				{/* Последние операции */}
				<Card className="col-span-4 group card-hover animate-slide-in">
					<CardHeader className="pb-4">
						<div className="flex items-center justify-between">
							<div>
								<CardTitle className="text-xl font-semibold">Последние операции</CardTitle>
								<CardDescription className="mt-1">Ваши недавние финансовые операции</CardDescription>
							</div>
							<Button
								variant="ghost"
								size="sm"
								onClick={() => navigate(PATH_KEYS.TRANSACTIONS)}
								className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 interactive focus-ring"
							>
								Все операции →
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{recentTransactions.map((transaction, index: number) => (
								<div
									key={transaction.id}
									className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 animate-fade-in"
									style={{ animationDelay: `${index * 0.05}s` }}
								>
									<div className="flex items-center space-x-3">
										<div
											className={`w-2 h-2 rounded-full animate-pulse ${
												transaction.type === 'income' ? 'bg-green-500' : 'bg-red-500'
											}`}
										></div>
										<div>
											<p className="text-sm font-medium text-gray-900">{transaction.description}</p>
											<p className="text-xs text-gray-500">{transaction.date}</p>
										</div>
									</div>
									<div className={`text-sm font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
										{transaction.type === 'income' ? '+' : ''}
										{transaction.amount.toLocaleString()} {transaction.currency}
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				{/* Быстрые действия */}
				<Card className="col-span-3 group card-hover animate-slide-in" style={{ animationDelay: '0.2s' }}>
					<CardHeader className="pb-4">
						<CardTitle className="text-xl font-semibold">Быстрые действия</CardTitle>
						<CardDescription className="mt-1">Часто используемые функции</CardDescription>
					</CardHeader>
					<CardContent className="space-y-3">
						<Button
							variant="outline"
							className="w-full justify-start h-12 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all duration-200 interactive focus-ring"
							onClick={() => navigate(PATH_KEYS.TRANSACTIONS)}
						>
							<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-100 mr-3">
								<Plus className="h-4 w-4 text-green-600" />
							</div>
							<div className="text-left">
								<div className="font-medium">Добавить доход</div>
								<div className="text-xs text-gray-500">Новая операция</div>
							</div>
						</Button>
						<Button
							variant="outline"
							className="w-full justify-start h-12 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200 interactive focus-ring"
							onClick={() => navigate(PATH_KEYS.TRANSACTIONS)}
						>
							<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-100 mr-3">
								<TrendingDown className="h-4 w-4 text-red-600" />
							</div>
							<div className="text-left">
								<div className="font-medium">Добавить расход</div>
								<div className="text-xs text-gray-500">Новая операция</div>
							</div>
						</Button>
						<Button
							variant="outline"
							className="w-full justify-start h-12 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 interactive focus-ring"
							onClick={() => navigate(PATH_KEYS.ACCOUNTS)}
						>
							<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 mr-3">
								<Wallet className="h-4 w-4 text-blue-600" />
							</div>
							<div className="text-left">
								<div className="font-medium">Управление счетами</div>
								<div className="text-xs text-gray-500">Настройки</div>
							</div>
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export default DashboardPageComponent;
