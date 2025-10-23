import { useDeferredValue, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Trash2 } from 'lucide-react';
import { historyApi } from '@/entities/history/api/history-api';
import { toast } from 'sonner';
import { DataPagination } from '@/shared/components/data-pagination';
import ErrorState from '@/shared/components/error-state';
import { getApiErrorMessage } from '@/shared/api/api-error';

const HistoryPageComponent = () => {
	const [search, setSearch] = useState('');
	const deferredSearch = useDeferredValue(search);
	const [page, setPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(5);

	// Получаем данные с API
	const { data: historyData, isLoading, error } = historyApi.getHistoryEntries({ search: deferredSearch.trim() || undefined }, page, itemsPerPage);
	const deleteHistoryMutation = historyApi.deleteHistoryEntry()();
	const clearHistoryMutation = historyApi.clearHistory()();

	// Показываем ошибку при наличии
	if (error) {
		return <ErrorState error={(error as any)?.message || 'Произошла ошибка при загрузке истории'} onRetry={() => window.location.reload()} />;
	}

	const entries = historyData?.entries || [];
	const total = historyData?.pagination?.total || 0;
	const totalPages = historyData?.pagination?.totalPages || 1;

	const handleDelete = async (id: string) => {
		try {
			await deleteHistoryMutation.mutateAsync({ id });
			toast.success('Запись удалена');
		} catch (error) {
			toast.error('Ошибка при удалении записи', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const handleClear = async () => {
		try {
			await clearHistoryMutation.mutateAsync();
			toast.success('История очищена');
		} catch (error) {
			toast.error('Ошибка при очистке истории', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const formatHistoryDate = (dateString: string) => {
		return new Date(dateString).toLocaleString('ru-RU', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">История действий</h1>
					<p className="text-muted-foreground">Журнал действий пользователя</p>
				</div>
				<Button variant="outline" onClick={handleClear} disabled={total === 0 || clearHistoryMutation.isPending}>
					<Trash2 className="h-4 w-4 mr-2" />
					{clearHistoryMutation.isPending ? 'Очистка...' : 'Очистить'}
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Поиск</CardTitle>
					<CardDescription>Быстрый фильтр по типу, заголовку и деталям</CardDescription>
				</CardHeader>
				<CardContent>
					<Input placeholder="Найдите событие..." value={search} onChange={e => setSearch(e.target.value)} />
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle>События</CardTitle>
							<CardDescription>Всего: {total}</CardDescription>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div>
							{Array.from({ length: itemsPerPage + 1 }).map((_, index) => (
								<div key={index} className="flex items-center justify-between space-x-4 py-2">
									<div className="w-32 h-4 p-5 bg-muted animate-pulse rounded" />
									<div className="w-20 h-4 p-5 text-muted-foreground bg-muted animate-pulse rounded" />
									<div className="w-40 h-4 p-5 text-muted-foreground bg-muted animate-pulse rounded" />
									<div className="w-48 h-4 p-5 text-muted-foreground bg-muted animate-pulse rounded" />
									<div className="w-8 h-4 p-5 text-muted-foreground bg-muted animate-pulse rounded" />
								</div>
							))}
						</div>
					) : entries.length === 0 ? (
						<div className="text-center py-10 text-muted-foreground">Событий не найдено</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Время</TableHead>
									<TableHead>Тип</TableHead>
									<TableHead>Заголовок</TableHead>
									<TableHead>Детали</TableHead>
									<TableHead className="w-[60px]"></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{entries.map(e => (
									<TableRow key={e.id}>
										<TableCell>{formatHistoryDate(e.createdAt)}</TableCell>
										<TableCell>
											<Badge variant="secondary">{e.type}</Badge>
										</TableCell>
										<TableCell className="font-medium">{e.title}</TableCell>
										<TableCell className="text-sm text-muted-foreground max-w-[480px] truncate">{e.details}</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => handleDelete(e.id)}
												disabled={deleteHistoryMutation.isPending}
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			<DataPagination
				currentPage={page}
				totalPages={totalPages}
				totalItems={total}
				itemsPerPage={itemsPerPage}
				onPageChange={setPage}
				onItemsPerPageChange={setItemsPerPage}
				isLoading={isLoading}
			/>
		</div>
	);
};

export default HistoryPageComponent;
