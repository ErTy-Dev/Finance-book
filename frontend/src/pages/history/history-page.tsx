import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Trash2 } from 'lucide-react';
import { useHistoryStore } from '@/entities/history/model/history-store';
import { formatHistoryDate } from '@/entities/history/model/history-store';
import { withErrorBoundary } from '@/shared/components/error-boundary';

const HistoryPageComponent = () => {
  const { entries, clear, remove } = useHistoryStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter((e) =>
      [e.title, e.details, e.type, Object.values(e.meta || {}).join(' ')].join(' ').toLowerCase().includes(q)
    );
  }, [entries, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">История действий</h1>
          <p className="text-muted-foreground">Локальный журнал действий пользователя</p>
        </div>
        <Button variant="outline" onClick={clear} disabled={entries.length === 0}>
          <Trash2 className="h-4 w-4 mr-2" /> Очистить
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Поиск</CardTitle>
          <CardDescription>Быстрый фильтр по типу, заголовку и деталям</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Найдите событие..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>События</CardTitle>
              <CardDescription>Всего: {filtered.length}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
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
                {filtered.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>{formatHistoryDate(e.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{e.type}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{e.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[480px] truncate">
                      {e.details}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => remove(e.id)}>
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
    </div>
  );
};

export const HistoryPage = withErrorBoundary(HistoryPageComponent);


