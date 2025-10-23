import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Skeleton } from '@/shared/components/ui/skeleton';

export const TransactionListSkeleton = () => {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Операции</CardTitle>
				<CardDescription>Загрузка операций...</CardDescription>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Тип</TableHead>
							<TableHead>Описание</TableHead>
							<TableHead>Сумма</TableHead>
							<TableHead>Счет</TableHead>
							<TableHead>Дата и время</TableHead>
							<TableHead>Теги</TableHead>
							<TableHead className="w-[50px] no-print"></TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{[...Array(5)].map((_, i) => (
							<TableRow key={i}>
								<TableCell>
									<div className="flex items-center space-x-2">
										<Skeleton className="h-4 w-4" />
										<Skeleton className="h-6 w-16" />
									</div>
								</TableCell>
								<TableCell>
									<div>
										<Skeleton className="h-4 w-32 mb-1" />
										<Skeleton className="h-3 w-24" />
									</div>
								</TableCell>
								<TableCell>
									<Skeleton className="h-4 w-20" />
								</TableCell>
								<TableCell>
									<div>
										<Skeleton className="h-4 w-24 mb-1" />
										<Skeleton className="h-3 w-16" />
									</div>
								</TableCell>
								<TableCell>
									<div>
										<Skeleton className="h-4 w-20 mb-1" />
										<Skeleton className="h-3 w-12" />
									</div>
								</TableCell>
								<TableCell>
									<div className="flex flex-wrap gap-1">
										<Skeleton className="h-5 w-12" />
										<Skeleton className="h-5 w-10" />
									</div>
								</TableCell>
								<TableCell>
									<Skeleton className="h-8 w-8" />
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
};
