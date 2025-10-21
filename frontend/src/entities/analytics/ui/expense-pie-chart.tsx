import { PieChart, Pie, Cell, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/shared/components/ui/chart';

interface ExpensePieChartProps {
	data: Array<{
		name: string;
		value: number;
		color: string;
		percentage: number;
		currency?: string;
	}>;
	title?: string;
	description?: string;
}

export const ExpensePieChart = ({ data, title = 'Расходы по категориям', description = 'Распределение ваших расходов' }: ExpensePieChartProps) => {
	const displayCurrency = data.length > 0 ? data[0].currency || 'RUB' : 'RUB';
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
				<CardTitle>{title}</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			<CardContent>
				<ChartContainer config={{}} className="h-80 w-full aspect-auto">
					<PieChart>
						<Pie
							data={data}
							cx="50%"
							cy="50%"
							labelLine={false}
							label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
							outerRadius={80}
							fill="#8884d8"
							dataKey="value"
						>
							{data.map((entry, index) => (
								<Cell key={`cell-${index}`} fill={entry.color} />
							))}
						</Pie>
						<ChartTooltip
							content={<ChartTooltipContent />}
							formatter={(value: number, name: string) => [`${(value as number).toLocaleString('ru-RU')} ${displayCurrency}`, name]}
						/>
						<Legend />
					</PieChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
};
