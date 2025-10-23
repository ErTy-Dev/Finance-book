import { memo } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';
import type { Transaction } from '../model/transaction-types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { getTransactionIcon, getTransactionTypeLabel, getTransactionTypeColor, formatAmount } from '../lib/transaction-helpers';

interface TransactionTableProps {
	transactions: Transaction[];
	onEdit?: (transaction: Transaction) => void;
	onDelete?: (transaction: Transaction) => void;
	onView?: (transaction: Transaction) => void;
}

const TransactionTableComponent = ({ transactions, onEdit, onDelete, onView }: TransactionTableProps) => {
	return (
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
				{transactions.map(transaction => (
					<TableRow key={transaction.id}>
						<TableCell>
							<div className="flex items-center space-x-2">
								{getTransactionIcon(transaction.type)}
								<Badge className={getTransactionTypeColor(transaction.type)}>{getTransactionTypeLabel(transaction.type)}</Badge>
							</div>
						</TableCell>
						<TableCell>
							<div>
								<p className="font-medium">{transaction.description}</p>
								<p className="text-sm text-muted-foreground">ID: {transaction.id}</p>
							</div>
						</TableCell>
						<TableCell>
							<span
								className={`font-medium ${
									transaction.type === 'income'
										? 'text-green-600'
										: transaction.type === 'expense'
										? 'text-red-600'
										: 'text-blue-600'
								}`}
							>
								{formatAmount(transaction.amount, transaction.type, transaction.account?.currency)}
							</span>
						</TableCell>
						<TableCell>
							<div>
								<p className="font-medium">{transaction.account?.name || 'Не указан'}</p>
								<p className="text-sm text-muted-foreground">{transaction.account?.type || ''}</p>
							</div>
						</TableCell>
						<TableCell>
							<div>
								<p className="font-medium">{format(new Date(transaction.date), 'dd.MM.yyyy', { locale: ru })}</p>
								<p className="text-sm text-muted-foreground">{format(new Date(transaction.date), 'HH:mm', { locale: ru })}</p>
							</div>
						</TableCell>
						<TableCell>
							<div className="flex flex-wrap gap-1">
								{transaction.tags?.slice(0, 2).map(tag => (
									<Badge key={tag} variant="secondary" className="text-xs">
										{tag}
									</Badge>
								))}
								{transaction.tags && transaction.tags.length > 2 && (
									<Badge variant="secondary" className="text-xs">
										+{transaction.tags.length - 2}
									</Badge>
								)}
							</div>
						</TableCell>
						<TableCell className="no-print">
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button variant="ghost" className="h-8 w-8 p-0">
										<MoreHorizontal className="h-4 w-4" />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end">
									{onView && (
										<DropdownMenuItem onClick={() => onView(transaction)}>
											<Eye className="mr-2 h-4 w-4" />
											Просмотр
										</DropdownMenuItem>
									)}
									{onEdit && (
										<DropdownMenuItem onClick={() => onEdit(transaction)}>
											<Edit className="mr-2 h-4 w-4" />
											Редактировать
										</DropdownMenuItem>
									)}
									{onDelete && (
										<DropdownMenuItem onClick={() => onDelete(transaction)} className="text-red-600">
											<Trash2 className="mr-2 h-4 w-4" />
											Удалить
										</DropdownMenuItem>
									)}
								</DropdownMenuContent>
							</DropdownMenu>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
};

export const TransactionTable = memo(TransactionTableComponent);
