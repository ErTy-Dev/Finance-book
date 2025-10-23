import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { RefreshCw, Calculator, ArrowLeftRight, Wallet } from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '@/entities/currency/model/currency-types';
import { currencyApi } from '@/entities/currency/api/currency-api';
import { accountApi } from '@/entities/account/api/account-api';
import { CurrencySkeleton } from './currency-skeleton';
import { toast } from 'sonner';
import { currencyLogger } from '@/entities/currency/lib/currency-logger';
import ErrorState from '@/shared/components/error-state';
import { getApiErrorMessage } from '@/shared/api/api-error';

const CurrencyPageComponent = () => {
	const [baseCurrency, setBaseCurrency] = useState('RUB');
	// Показываем все валюты кроме базовой
	const selectedCurrencies = SUPPORTED_CURRENCIES.filter(currency => currency.code !== baseCurrency).map(currency => currency.code);
	const [conversionAmount, setConversionAmount] = useState('');
	const [fromCurrency, setFromCurrency] = useState('RUB');
	const [toCurrency, setToCurrency] = useState('USD');
	const [selectedAccountId, setSelectedAccountId] = useState<string>('');

	// Получаем список счетов
	const { data: accountsData } = accountApi.getAccounts();

	// Получаем выбранный счет
	const selectedAccount = accountsData?.find(account => account.id === selectedAccountId);

	// Получаем курсы валют
	const { data: ratesData, isLoading, refetch, error } = currencyApi.getCurrentRates(baseCurrency)();

	// Мутация для конвертации валют
	const convertCurrencyMutation = currencyApi.convertCurrency()();

	// Показываем ошибку при наличии
	if (error) {
		return (
			<ErrorState error={(error as any)?.message || 'Произошла ошибка при загрузке курсов валют'} onRetry={() => window.location.reload()} />
		);
	}
	// Генерируем курсы покупки/продажи на основе базового курса
	const generateExchangeRates = () => {
		if (!ratesData) return [];

		return selectedCurrencies.map(currency => {
			const baseRate = ratesData.rates[currency] || 1;
			const spread = 0.02; // 2% спред между покупкой и продажей

			// Всегда показываем сколько базовой валюты за 1 единицу валюты
			// Например: 1 USD = 88 KGS
			const buyRate = (1 / baseRate) * (1 + spread);
			const sellRate = (1 / baseRate) * (1 - spread);

			return {
				currency,
				buyRate,
				sellRate,
			};
		});
	};

	const exchangeRates = generateExchangeRates();

	const calculateConversion = () => {
		const amount = parseFloat(conversionAmount);
		if (!amount || !ratesData) return null;

		// Проверяем, что сумма не превышает доступный баланс
		if (selectedAccount && amount > selectedAccount.balance) {
			return null;
		}

		let rate, convertedAmount;

		if (fromCurrency === baseCurrency) {
			// Если конвертируем ИЗ базовой валюты В другую
			rate = ratesData.rates[toCurrency] || 1;
			convertedAmount = amount * rate;
		} else if (toCurrency === baseCurrency) {
			// Если конвертируем ИЗ другой валюты В базовую
			rate = 1 / (ratesData.rates[fromCurrency] || 1);
			convertedAmount = amount * rate;
		} else {
			// Если конвертируем между двумя небазовыми валютами
			const fromRate = ratesData.rates[fromCurrency] || 1;
			const toRate = ratesData.rates[toCurrency] || 1;
			rate = toRate / fromRate;
			convertedAmount = amount * rate;
		}

		return {
			from: fromCurrency,
			to: toCurrency,
			amount,
			convertedAmount,
			rate,
		};
	};

	const conversionResult = calculateConversion();

	const getCurrencyInfo = (code: string) => {
		return SUPPORTED_CURRENCIES.find(c => c.code === code);
	};

	const formatRate = (rate: number) => {
		return rate.toFixed(4);
	};

	const formatAmount = (amount: number) => {
		return amount.toLocaleString('ru-RU', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
	};

	// Обработчик выбора счета
	const handleAccountSelect = (accountId: string) => {
		setSelectedAccountId(accountId);
		const account = accountsData?.find(acc => acc.id === accountId);
		if (account) {
			setFromCurrency(account.currency);
			setConversionAmount(account.balance.toString());
		}
	};

	// Обработчик конвертации валют
	const handleConvertCurrency = async () => {
		if (!selectedAccountId || !conversionAmount || !conversionResult) {
			return;
		}

		try {
			const result = await convertCurrencyMutation.mutateAsync({
				accountId: selectedAccountId,
				amount: parseFloat(conversionAmount),
				fromCurrency,
				toCurrency,
			});

			// Показываем успешное сообщение с деталями
			toast.success(
				`Конвертация выполнена! ${formatAmount(parseFloat(conversionAmount))} ${fromCurrency} → ${formatAmount(
					result.convertedAmount
				)} ${toCurrency}`
			);

			// Логируем в историю
			currencyLogger.converted(fromCurrency, toCurrency, parseFloat(conversionAmount));

			// Очищаем форму после успешной конвертации
			setConversionAmount('');
		} catch (error) {
			console.error('Ошибка конвертации:', error);
			toast.error('Ошибка при конвертации валют', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	if (isLoading) {
		return <CurrencySkeleton />;
	}

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Валюты</h1>
				<p className="text-muted-foreground">Курсы валют и конвертация</p>
			</div>

			<div className="grid gap-6 lg:grid-cols-2">
				{/* Конвертер валют */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2">
							<Calculator className="h-5 w-5" />
							<span>Конвертер валют</span>
						</CardTitle>
						<CardDescription>Конвертируйте валюты в реальном времени</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						{/* Выбор счета */}
						<div className="space-y-2">
							<label className="text-sm font-medium flex items-center space-x-2">
								<Wallet className="h-4 w-4" />
								<span>Выберите счет</span>
							</label>
							<Select value={selectedAccountId} onValueChange={handleAccountSelect}>
								<SelectTrigger>
									<SelectValue placeholder="Выберите счет для конвертации" />
								</SelectTrigger>
								<SelectContent>
									{accountsData?.map(account => (
										<SelectItem key={account.id} value={account.id}>
											<div className="flex items-center justify-between w-full">
												<span>{account.name}</span>
												<span className="text-sm text-muted-foreground ml-2">
													{formatAmount(account.balance)} {account.currency}
												</span>
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-2">
							<label className="text-sm font-medium">Сумма</label>
							<Input
								type="number"
								placeholder="Введите сумму"
								value={conversionAmount}
								onChange={e => setConversionAmount(e.target.value)}
							/>
							{selectedAccount && (
								<div className="flex items-center justify-between">
									<div className="text-xs text-muted-foreground">
										Доступно: {formatAmount(selectedAccount.balance)} {selectedAccount.currency}
									</div>
									<Button variant="outline" size="sm" onClick={() => setConversionAmount(selectedAccount.balance.toString())}>
										Использовать всю сумму
									</Button>
								</div>
							)}
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<label className="text-sm font-medium">Из валюты</label>
								<Select value={fromCurrency} onValueChange={setFromCurrency}>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{SUPPORTED_CURRENCIES.map(currency => (
											<SelectItem key={currency.code} value={currency.code}>
												{currency.code}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">В валюту</label>
								<Select value={toCurrency} onValueChange={setToCurrency}>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{SUPPORTED_CURRENCIES.map(currency => (
											<SelectItem key={currency.code} value={currency.code}>
												{currency.code}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Предупреждение о превышении баланса */}
						{selectedAccount && parseFloat(conversionAmount) > selectedAccount.balance && (
							<div className="p-3 bg-red-50 border border-red-200 rounded-lg">
								<div className="text-sm text-red-600">Сумма превышает доступный баланс на счете</div>
							</div>
						)}

						{conversionResult && (
							<div className="p-4 bg-muted rounded-lg">
								<div className="text-center">
									<div className="text-2xl font-bold">
										{formatAmount(conversionResult.convertedAmount)} {conversionResult.to}
									</div>
									<div className="text-sm text-muted-foreground">Курс: {formatRate(conversionResult.rate)}</div>
								</div>
							</div>
						)}

						<Button
							className="w-full"
							disabled={
								!conversionAmount ||
								!selectedAccountId ||
								(selectedAccount && parseFloat(conversionAmount) > selectedAccount.balance) ||
								convertCurrencyMutation.isPending
							}
							onClick={handleConvertCurrency}
						>
							<ArrowLeftRight className="mr-2 h-4 w-4" />
							{convertCurrencyMutation.isPending ? 'Конвертация...' : 'Конвертировать'}
						</Button>
					</CardContent>
				</Card>

				{/* Актуальные курсы */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle>Курсы валют</CardTitle>
								<CardDescription>
									за последние два часа (к {getCurrencyInfo(baseCurrency)?.name || baseCurrency}) • {selectedCurrencies.length}{' '}
									валют
								</CardDescription>
							</div>
							<div className="flex space-x-2">
								<Select value={baseCurrency} onValueChange={setBaseCurrency}>
									<SelectTrigger className="w-32">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{SUPPORTED_CURRENCIES.map(currency => (
											<SelectItem key={currency.code} value={currency.code}>
												{currency.code}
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
						{ratesData && (
							<div className="space-y-4">
								{/* Простая таблица курсов */}
								<div className="space-y-3 max-h-96 overflow-y-auto">
									{exchangeRates.map(rate => {
										const currencyInfo = getCurrencyInfo(rate.currency);
										if (!currencyInfo) return null;

										return (
											<div key={rate.currency} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
												<div className="flex items-center space-x-3">
													<span className="font-medium text-gray-600">{rate.currency}</span>
												</div>
												<div className="flex space-x-8">
													<div className="text-right">
														<div className="text-sm text-gray-500">покупка</div>
														<div className="text-lg font-bold text-gray-800">{formatRate(rate.buyRate)}</div>
													</div>
													<div className="text-right">
														<div className="text-sm text-gray-500">продажа</div>
														<div className="text-lg font-bold text-gray-800">{formatRate(rate.sellRate)}</div>
													</div>
												</div>
											</div>
										);
									})}
								</div>

								{/* Информация об обновлении */}
								<div className="text-xs text-muted-foreground text-center">
									Курсы обновлены: {new Date(ratesData.date).toLocaleString('ru-RU')}
								</div>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export default CurrencyPageComponent;
