import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

export const AccountsSkeleton = () => {
	return (
		<div className="space-y-6">
			{/* Заголовок */}
			<div className="flex items-center justify-between">
				<div>
					<Skeleton className="h-9 w-64 mb-2" />
					<Skeleton className="h-5 w-80" />
				</div>
				<div className="flex items-center gap-2">
					<Skeleton className="h-10 w-32" />
					<Skeleton className="h-10 w-24" />
					<Skeleton className="h-10 w-36" />
				</div>
			</div>

			{/* Статистика */}
			<div className="mb-8">
				<div className="grid gap-6 md:grid-cols-3">
					{/* Общий баланс */}
					<Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-9 w-9 rounded-lg" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-32 mb-2" />
							<Skeleton className="h-4 w-20" />
						</CardContent>
					</Card>

					{/* Активных счетов */}
					<Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
							<Skeleton className="h-4 w-28" />
							<Skeleton className="h-9 w-9 rounded-lg" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-8 mb-2" />
							<Skeleton className="h-4 w-24" />
						</CardContent>
					</Card>

					{/* Средний баланс */}
					<Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
							<Skeleton className="h-4 w-28" />
							<Skeleton className="h-9 w-9 rounded-lg" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-32 mb-2" />
							<Skeleton className="h-4 w-20" />
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Список счетов */}
			<div className="mt-8">
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					{[...Array(6)].map((_, i) => (
						<Card key={i}>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<div className="flex items-center gap-2">
									<Skeleton className="w-3 h-3 rounded-full" />
									<Skeleton className="h-4 w-24" />
								</div>
								<Skeleton className="h-4 w-4" />
							</CardHeader>
							<CardContent>
								<Skeleton className="h-8 w-32 mb-2" />
								<Skeleton className="h-3 w-20 mb-4" />

								<div className="flex items-center justify-between mt-4">
									<Skeleton className="h-6 w-16" />
									<div className="flex items-center gap-1">
										<Skeleton className="h-8 w-8" />
										<Skeleton className="h-8 w-8" />
										<Skeleton className="h-8 w-8" />
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</div>
	);
};
