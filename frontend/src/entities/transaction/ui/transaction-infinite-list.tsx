import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { type Transaction } from '../model/transaction-types';
import { InfiniteScroll } from '@/shared/components/ui/infinite-scroll';
import { TransactionTable } from './transaction-table';

interface TransactionInfiniteListProps {
	transactions: Transaction[];
	hasMore: boolean;
	isLoading: boolean;
	onLoadMore: () => void;
	onEdit?: (transaction: Transaction) => void;
	onDelete?: (transaction: Transaction) => void;
	onView?: (transaction: Transaction) => void;
	onRefresh?: () => void;
}

export const TransactionInfiniteList = ({
	transactions,
	hasMore,
	isLoading,
	onLoadMore,
	onEdit,
	onDelete,
	onView,
	onRefresh,
}: TransactionInfiniteListProps) => {
	const [isRefreshing, setIsRefreshing] = useState(false);

	const handleRefresh = async () => {
		if (onRefresh) {
			setIsRefreshing(true);
			await onRefresh();
			setIsRefreshing(false);
		}
	};

	if (transactions.length === 0 && !isLoading) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Операции</CardTitle>
					<CardDescription>Операции не найдены</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<p className="text-muted-foreground">Операции не найдены</p>
						<p className="text-sm text-muted-foreground mt-2">Добавьте первую операцию, чтобы начать учет финансов</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div className="space-y-1.5">
						<CardTitle>Операции</CardTitle>
						<CardDescription>Список ваших финансовых операций ({transactions.length})</CardDescription>
					</div>
					{onRefresh && (
						<Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
							<RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
						</Button>
					)}
				</div>
			</CardHeader>
			<CardContent>
				<InfiniteScroll
					hasMore={hasMore}
					isLoading={isLoading}
					onLoadMore={onLoadMore}
					loadingComponent={
						<div className="flex justify-center items-center py-4">
							<div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
							<span className="ml-2 text-sm text-muted-foreground">Загрузка операций...</span>
						</div>
					}
					endMessage={<div className="text-center py-4 text-sm text-muted-foreground">Все операции загружены</div>}
				>
					<TransactionTable transactions={transactions} onEdit={onEdit} onDelete={onDelete} onView={onView} />
				</InfiniteScroll>
			</CardContent>
		</Card>
	);
};
