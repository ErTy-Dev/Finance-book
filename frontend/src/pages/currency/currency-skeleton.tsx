import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

export const CurrencySkeleton = () => {
	return (
		<div className="space-y-6">
			{/* Заголовок */}
			<div>
				<Skeleton className="h-8 w-32 mb-2" />
				<Skeleton className="h-4 w-64" />
			</div>

			<div className="grid gap-6 lg:grid-cols-2">
				{/* Конвертер валют - скелетон */}
				<Card>
					<CardHeader>
						<div className="flex items-center space-x-2">
							<Skeleton className="h-5 w-5" />
							<Skeleton className="h-6 w-32" />
						</div>
						<Skeleton className="h-4 w-48" />
					</CardHeader>
					<CardContent className="space-y-4">
						{/* Выбор счета */}
						<div className="space-y-2">
							<div className="flex items-center space-x-2">
								<Skeleton className="h-4 w-4" />
								<Skeleton className="h-4 w-20" />
							</div>
							<Skeleton className="h-10 w-full" />
						</div>

						{/* Сумма */}
						<div className="space-y-2">
							<Skeleton className="h-4 w-12" />
							<Skeleton className="h-10 w-full" />
							<div className="flex items-center justify-between">
								<Skeleton className="h-3 w-32" />
								<Skeleton className="h-8 w-32" />
							</div>
						</div>

						{/* Валюты */}
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Skeleton className="h-4 w-16" />
								<Skeleton className="h-10 w-full" />
							</div>
							<div className="space-y-2">
								<Skeleton className="h-4 w-16" />
								<Skeleton className="h-10 w-full" />
							</div>
						</div>

						{/* Результат конвертации */}
						<Skeleton className="h-20 w-full" />

						{/* Кнопка */}
						<Skeleton className="h-10 w-full" />
					</CardContent>
				</Card>

				{/* Курсы валют - скелетон */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<Skeleton className="h-6 w-24 mb-2" />
								<Skeleton className="h-4 w-48" />
							</div>
							<div className="flex space-x-2">
								<Skeleton className="h-8 w-20" />
								<Skeleton className="h-8 w-8" />
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{/* Список курсов */}
							<div className="space-y-3 max-h-96 overflow-y-auto">
								{[...Array(6)].map((_, i) => (
									<div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
										<div className="flex items-center space-x-3">
											<Skeleton className="h-4 w-8" />
										</div>
										<div className="flex space-x-8">
											<div className="text-right">
												<Skeleton className="h-3 w-12 mb-1" />
												<Skeleton className="h-5 w-16" />
											</div>
											<div className="text-right">
												<Skeleton className="h-3 w-12 mb-1" />
												<Skeleton className="h-5 w-16" />
											</div>
										</div>
									</div>
								))}
							</div>

							{/* Информация об обновлении */}
							<div className="text-center">
								<Skeleton className="h-3 w-48 mx-auto" />
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
