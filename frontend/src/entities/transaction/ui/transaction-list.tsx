import { memo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import type { Transaction } from '../model/transaction-types';
import { TransactionTable } from './transaction-table';
import { TransactionListSkeleton } from './transaction-list-skeleton';

interface TransactionListProps {
	transactions: Transaction[];
	isLoading?: boolean;
	onEdit?: (transaction: Transaction) => void;
	onDelete?: (transaction: Transaction) => void;
	onView?: (transaction: Transaction) => void;
}

const TransactionListComponent = ({ transactions, isLoading = false, onEdit, onDelete, onView }: TransactionListProps) => {
	if (isLoading) {
		return <TransactionListSkeleton />;
	}

	if (transactions.length === 0) {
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
				<CardTitle>Операции</CardTitle>
				<CardDescription>Список ваших финансовых операций</CardDescription>
			</CardHeader>
			<CardContent>
				<TransactionTable transactions={transactions} onEdit={onEdit} onDelete={onDelete} onView={onView} />
			</CardContent>
		</Card>
	);
};

export const TransactionList = memo(TransactionListComponent);
