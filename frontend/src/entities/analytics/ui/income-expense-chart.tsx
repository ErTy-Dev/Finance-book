import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { useState } from 'react';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/shared/components/ui/chart';

interface IncomeExpenseChartProps {
	data: Array<{
		month: number;
		monthName: string;
		income: number;
		expense: number;
		balance: number;
		currency: string;
	}>;
	title?: string;
	description?: string;
}

type ChartType = 'line' | 'bar';

export const IncomeExpenseChart = ({
	data,
	title = 'Доходы и расходы',
	description = 'Динамика доходов и расходов по месяцам',
}: IncomeExpenseChartProps) => {
	const [chartType, setChartType] = useState<ChartType>('line');

	const displayCurrency = data.length > 0 ? data[0].currency : 'RUB';

	const chartConfig = {
		income: { label: 'Доходы', color: '#10B981' },
		expense: { label: 'Расходы', color: '#EF4444' },
		balance: { label: 'Баланс', color: '#3B82F6' },
	} as const;

	if (!data || data.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<p className="text-muted-foreground">Нет данных для отображения</p>
						<p className="text-sm text-muted-foreground mt-2">Добавьте операции для построения аналитики</p>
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
						<CardTitle>{title}</CardTitle>
						<CardDescription>{description}</CardDescription>
					</div>
					<div className="flex space-x-2">
						<Button variant={chartType === 'line' ? 'default' : 'outline'} size="sm" onClick={() => setChartType('line')}>
							<TrendingUp className="h-4 w-4 mr-2" />
							Линейный
						</Button>
						<Button variant={chartType === 'bar' ? 'default' : 'outline'} size="sm" onClick={() => setChartType('bar')}>
							<BarChart3 className="h-4 w-4 mr-2" />
							Столбчатый
						</Button>
					</div>
				</div>
			</CardHeader>
			<CardContent className="pt-6">
				<ChartContainer config={chartConfig} className="h-80 w-full aspect-auto">
					{chartType === 'line' ? (
						<LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
							<CartesianGrid strokeDasharray="3 3" />
							<XAxis dataKey="monthName" />
							<YAxis tickFormatter={value => `${value.toLocaleString('ru-RU')} ${displayCurrency}`} padding={{ top: 24 }} />
							<ChartTooltip
								content={<ChartTooltipContent />}
								formatter={(value: number, name: string, item?: { color?: string }) => (
									<div className="flex items-center gap-1">
										<span className="text-muted-foreground">{chartConfig[name as keyof typeof chartConfig]?.label || name}:</span>
										<span style={{ color: item?.color }}>
											{Number(value).toLocaleString('ru-RU')} {displayCurrency}
										</span>
									</div>
								)}
							/>
							<ChartLegend content={<ChartLegendContent />} />
							<Line type="monotone" dataKey="income" stroke="var(--color-income)" strokeWidth={2} name="income" />
							<Line type="monotone" dataKey="expense" stroke="var(--color-expense)" strokeWidth={2} name="expense" />
							<Line type="monotone" dataKey="balance" stroke="var(--color-balance)" strokeWidth={2} name="balance" />
						</LineChart>
					) : (
						<BarChart data={data} margin={{ top: 24, right: 16, left: 8, bottom: 0 }}>
							<CartesianGrid strokeDasharray="3 3" />
							<XAxis dataKey="monthName" />
							<YAxis tickFormatter={value => `${value.toLocaleString('ru-RU')} ${displayCurrency}`} padding={{ top: 24 }} />
							<ChartTooltip
								content={<ChartTooltipContent />}
								formatter={(value: number, name: string, item?: { color?: string }) => (
									<div className="flex items-center gap-1">
										<span className="text-muted-foreground">{chartConfig[name as keyof typeof chartConfig]?.label || name}:</span>
										<span style={{ color: item?.color }}>
											{Number(value).toLocaleString('ru-RU')} {displayCurrency}
										</span>
									</div>
								)}
							/>
							<ChartLegend content={<ChartLegendContent />} />
							<Bar dataKey="income" fill="var(--color-income)" name="income" />
							<Bar dataKey="expense" fill="var(--color-expense)" name="expense" />
							<Bar dataKey="balance" fill="var(--color-balance)" name="balance" />
						</BarChart>
					)}
				</ChartContainer>
			</CardContent>
		</Card>
	);
};
