import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';

export const AnalyticsDashboardSkeleton = () => {
	return (
		<div className="space-y-6">
			{/* Фильтры */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center">
							<Skeleton className="mr-2 h-5 w-5" />
							<Skeleton className="h-5 w-32" />
						</CardTitle>
						<Skeleton className="h-8 w-24" />
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* Период и категория */}
						<div className="flex flex-wrap gap-4">
							<div className="flex items-center space-x-2">
								<Skeleton className="h-4 w-4" />
								<Skeleton className="h-4 w-16" />
								<Skeleton className="h-9 w-40" />
							</div>

							<div className="flex items-center space-x-2">
								<Skeleton className="h-4 w-4" />
								<Skeleton className="h-4 w-20" />
								<Skeleton className="h-9 w-40" />
							</div>

							{/* Валюта */}
							<div className="flex items-center space-x-2">
								<Skeleton className="h-4 w-16" />
								<Skeleton className="h-9 w-32" />
							</div>
						</div>

						{/* Пользовательский диапазон дат */}
						<div className="border-t pt-4">
							<div className="flex items-center space-x-4">
								<Skeleton className="h-8 w-48" />
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Общая статистика */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">
							<Skeleton className="h-4 w-24" />
						</CardTitle>
						<Skeleton className="h-4 w-4" />
					</CardHeader>
					<CardContent>
						<Skeleton className="h-8 w-32 mb-2" />
						<Skeleton className="h-3 w-28" />
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">
							<Skeleton className="h-4 w-28" />
						</CardTitle>
						<Skeleton className="h-4 w-4" />
					</CardHeader>
					<CardContent>
						<Skeleton className="h-8 w-32 mb-2" />
						<Skeleton className="h-3 w-28" />
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">
							<Skeleton className="h-4 w-16" />
						</CardTitle>
						<Skeleton className="h-4 w-4" />
					</CardHeader>
					<CardContent>
						<Skeleton className="h-8 w-32 mb-2" />
						<Skeleton className="h-3 w-24" />
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">
							<Skeleton className="h-4 w-36" />
						</CardTitle>
						<Skeleton className="h-4 w-4" />
					</CardHeader>
					<CardContent>
						<Skeleton className="h-8 w-16 mb-2" />
						<Skeleton className="h-3 w-32" />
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
						{/* Pie Chart Skeleton */}
						<Card>
							<CardHeader>
								<CardTitle>
									<Skeleton className="h-5 w-32" />
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="flex items-center justify-center h-80">
									<Skeleton className="h-64 w-64 rounded-full" />
								</div>
							</CardContent>
						</Card>

						{/* Line Chart Skeleton */}
						<Card>
							<CardHeader>
								<CardTitle>
									<Skeleton className="h-5 w-40" />
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="h-80">
									<Skeleton className="h-full w-full" />
								</div>
							</CardContent>
						</Card>
					</div>
				</TabsContent>

				<TabsContent value="expenses" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>
								<Skeleton className="h-5 w-48" />
							</CardTitle>
							<Skeleton className="h-4 w-64" />
						</CardHeader>
						<CardContent>
							<div className="flex items-center justify-center h-80">
								<Skeleton className="h-64 w-64 rounded-full" />
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="trends" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>
								<Skeleton className="h-5 w-40" />
							</CardTitle>
							<Skeleton className="h-4 w-56" />
						</CardHeader>
						<CardContent>
							<div className="h-80">
								<Skeleton className="h-full w-full" />
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};
