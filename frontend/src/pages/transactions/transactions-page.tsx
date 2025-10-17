import { useState, useMemo, useDeferredValue, useCallback, memo } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { AttachmentViewer } from '@/entities/attachment/ui/attachment-viewer';
import { Plus, Download } from 'lucide-react';
import { useHistoryStore } from '@/entities/history/model/history-store';
import { TransactionForm } from '@/entities/transaction/ui/transaction-form';
import { TransactionList } from '@/entities/transaction/ui/transaction-list';
import { TransactionInfiniteList } from '@/entities/transaction/ui/transaction-infinite-list';
import { TransactionViewDialog } from '@/entities/transaction/ui/transaction-view-dialog';
import { TransactionFiltersComponent } from '@/entities/filter/ui/transaction-filters';
import { FilterPresets } from '@/entities/filter/ui/filter-presets';
import { type Transaction, type CreateTransactionData } from '@/entities/transaction/model/transaction-types';
import { type Attachment, type CreateAttachmentData } from '@/entities/attachment/model/attachment-types';
import { type TransactionFilters, type FilterPreset } from '@/entities/filter/model/filter-types';
import { useTransactionFilterStore } from '@/entities/filter/model/transaction-filter-store';
import { withErrorBoundary } from '@/shared/components/error-boundary';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { categoryApi } from '@/entities/category/api/category-api';
import { accountApi } from '@/entities/account/api/account-api';
import { attachmentApi } from '@/entities/attachment/api/attachment-api';
import { toast } from 'sonner';
import { DataPagination } from '@/shared/components/data-pagination';

const itemPerPage = 5;

const TransactionsPageComponent = memo(() => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [transactionAttachments, setTransactionAttachments] = useState<Attachment[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [transactionToView, setTransactionToView] = useState<Transaction | null>(null);
  const [isAttachmentViewerOpen, setIsAttachmentViewerOpen] = useState(false);
  const [currentAttachmentIndex, setCurrentAttachmentIndex] = useState(0);
  
  // Store для фильтров
  const {
    filters,
    presets,
    activePresetId,
    setFilters,
    resetFilters,
    applyPreset,
    savePreset,
    updatePreset,
    deletePreset,
    setDefaultPreset,
  } = useTransactionFilterStore();
  
  // Отложенное значение для search
  const deferredSearch = useDeferredValue(filters.search);
  
  const [viewMode, setViewMode] = useState<'list' | 'infinite'>('list');

  // Получаем данные с API - мемоизируем для оптимизации
  const apiFilters = useMemo(() => {
    const result: Record<string, unknown> = {};
    
    // Тип операции
    if (filters.type && filters.type !== 'all') {
      result.type = filters.type;
    }
    
    // Категории
    if (filters.categoryId) {
      result.categoryId = filters.categoryId;
    }
    if (filters.categoryIds && filters.categoryIds.length > 0) {
      result.categoryIds = filters.categoryIds;
    }
    
    // Счета
    if (filters.accountId) {
      result.accountId = filters.accountId;
    }
    if (filters.accountIds && filters.accountIds.length > 0) {
      result.accountIds = filters.accountIds;
    }
    
    // Даты
    if (filters.dateFrom) {
      result.dateFrom = filters.dateFrom;
    }
    if (filters.dateTo) {
      result.dateTo = filters.dateTo;
    }
    
    // Суммы
    if (filters.amountMin !== undefined) {
      result.amountMin = filters.amountMin;
    }
    if (filters.amountMax !== undefined) {
      result.amountMax = filters.amountMax;
    }
    
    // Теги
    if (filters.tags && filters.tags.length > 0) {
      result.tags = filters.tags;
    }
    
    // Поиск
    if (deferredSearch) {
      result.search = deferredSearch;
    }
    
    // Сортировка
    if (filters.sortBy) {
      result.sortBy = filters.sortBy;
    }
    if (filters.sortOrder) {
      result.sortOrder = filters.sortOrder;
    }
    
    console.log('📡 API Filters:', result);
    return result;
  }, [
    filters.type,
    filters.categoryId,
    filters.categoryIds,
    filters.accountId,
    filters.accountIds,
    filters.dateFrom,
    filters.dateTo,
    filters.amountMin,
    filters.amountMax,
    filters.tags,
    filters.sortBy,
    filters.sortOrder,
    deferredSearch
  ]);

  // Обычный запрос для режима списка
  const { data: transactionsData, isLoading } = transactionApi.getTransactions(apiFilters, filters.page || 1, filters.limit);
  
  // Infinite query для режима бесконечного скролла
  const { 
    data: infiniteData, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = transactionApi.getInfiniteTransactions(apiFilters, filters.limit);

  const { data: categories } = categoryApi.getCategories();
  const { data: accounts } = accountApi.getAccounts();

  // Мутации для работы с транзакциями
  const createTransactionMutation = transactionApi.createTransaction()();
  const updateTransactionMutation = transactionApi.updateTransaction()();
  const deleteTransactionMutation = transactionApi.deleteTransaction()();

  // Мутации для работы с вложениями
  const uploadAttachmentMutation = attachmentApi.uploadAttachment()();
  const deleteAttachmentMutation = attachmentApi.deleteAttachment()();

  // Данные для обычного режима
  const transactions = useMemo(() => transactionsData?.list || [], [transactionsData?.list]);
  const totalPages = transactionsData?.pagination?.totalPages || 1;
  const totalItems = transactionsData?.pagination?.total || 0;

  // Данные для infinite scroll режима
  const allTransactions = useMemo(() => {
    if (viewMode === 'infinite' && infiniteData?.pages) {
      return infiniteData.pages.flatMap(page => page.list || []);
    }
    return transactions;
  }, [viewMode, infiniteData?.pages, transactions]);


  const handleExportPdf = useCallback(async () => {
    try {
      // Динамический импорт jsPDF
      const [{ default: jsPDF }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable')
      ]);

      const doc = new jsPDF();
      const title = 'Список операций';
      doc.setFontSize(14);
      doc.text(title, 14, 16);

      const rows = transactions.map((t: Transaction) => [
        
        t.id,
        t.type === 'income' ? 'Доход' : t.type === 'expense' ? 'Расход' : 'Перевод',
        (t.amount < 0 ? '-' : '') + '₽ ' + Math.abs(t.amount).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        t.description,
        t.date,
        (t.tags || []).join(', '),
      ]);

      // @ts-expect-error - autotable typings are provided by side-effect import
      doc.autoTable({
        head: [['ID', 'Тип', 'Сумма', 'Описание', 'Дата', 'Теги']],
        body: rows,
        startY: 22,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [59, 130, 246] },
        theme: 'grid',
      });

      doc.save('transactions.pdf');
      // История
      useHistoryStore.getState().log({
        type: 'export:pdf',
        title: 'Экспорт в PDF',
        meta: { rows: rows.length },
      });
    } catch (error) {
      console.error('Ошибка при экспорте PDF:', error);
    }
  }, [transactions]);

  const handleAddTransaction = useCallback(async (data: CreateTransactionData) => {
    try {
      // Собираем ID вложений
      const attachmentIds = transactionAttachments.map(att => att.id);
      
      await createTransactionMutation.mutateAsync({
        ...data,
        attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined
      });
      
      toast.success('Операция создана', {
        description: `Операция "${data.description}" успешно добавлена`,
        duration: 3000,
      });
      
      // Очищаем вложения после создания
      setTransactionAttachments([]);
      setIsAddDialogOpen(false);
      
      useHistoryStore.getState().log({
        type: 'transaction:create',
        title: 'Создана операция',
        details: data.description,
        meta: { amount: data.amount, type: data.type, attachments: attachmentIds.length },
      });
    } catch (error) {
      console.error('Ошибка при создании операции:', error);
      toast.error('Ошибка создания операции', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [createTransactionMutation, transactionAttachments]);

  const handleEditTransaction = useCallback((transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsEditDialogOpen(true);
    
    // Устанавливаем вложения для выбранной транзакции
    setTransactionAttachments(transaction.attachments || []);
  }, []);

  const handleDeleteTransaction = useCallback((transaction: Transaction) => {
    setTransactionToDelete(transaction);
    setIsDeleteDialogOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!transactionToDelete) return;
    
    try {
      await deleteTransactionMutation.mutateAsync({ id: transactionToDelete.id });
      toast.success('Операция удалена', {
        description: 'Операция успешно удалена',
        duration: 3000,
      });
      useHistoryStore.getState().log({
        type: 'transaction:delete',
        title: 'Удалена операция',
        meta: { id: transactionToDelete.id },
      });
      setTransactionToDelete(null);
    } catch (error) {
      console.error('Ошибка при удалении операции:', error);
      toast.error('Ошибка удаления операции', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [transactionToDelete, deleteTransactionMutation]);

  const handleViewTransaction = useCallback((transaction: Transaction) => {
    console.log('Viewing transaction:', transaction);
    setTransactionToView(transaction);
    setIsViewDialogOpen(true);
  }, []);

  const handleAttachmentUpload = useCallback(async (data: unknown) => {
    const attachmentData = data as CreateAttachmentData;
    console.log('Uploading attachment:', attachmentData);
    
    // Показываем уведомление о начале загрузки
    const loadingToast = toast.loading('Загрузка файла...', {
      description: `Загружается "${attachmentData.file.name}"`,
    });
    
    try {
      // Создаем FormData для загрузки файла
      const formData = new FormData();
      formData.append('file', attachmentData.file);
      if (attachmentData.category) {
        formData.append('category', attachmentData.category);
      }

      const uploadedAttachment = await uploadAttachmentMutation.mutateAsync(formData);
      console.log('Uploaded attachment:', uploadedAttachment);
      
      // Добавляем вложение в локальный список
      setTransactionAttachments(prev => {
        const newAttachments = [...prev, uploadedAttachment];
        console.log('Updated transactionAttachments:', newAttachments);
        return newAttachments;
      });
      
      // Обновляем уведомление на успешное
      toast.success('Файл загружен', {
        id: loadingToast,
        description: `Файл "${attachmentData.file.name}" успешно загружен`,
        duration: 3000,
      });
      
      useHistoryStore.getState().log({
        type: 'attachment:upload',
        title: 'Загружено вложение',
        meta: { name: attachmentData.file.name, id: uploadedAttachment.id },
      });
    } catch (error) {
      console.error('Ошибка при загрузке файла:', error);
      
      // Обновляем уведомление на ошибку
      toast.error('Ошибка загрузки файла', {
        id: loadingToast,
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [uploadAttachmentMutation]);

  const handleAttachmentRemove = useCallback(async (attachmentId: string) => {
    console.log('Removing attachment:', attachmentId);
    
    try {
      await deleteAttachmentMutation.mutateAsync({ id: attachmentId });
      
      // Удаляем вложение из локального списка
      setTransactionAttachments(prev => prev.filter(att => att.id !== attachmentId));
      
      toast.success('Файл удален', {
        description: 'Файл успешно удален',
        duration: 3000,
      });
      
      useHistoryStore.getState().log({
        type: 'attachment:remove',
        title: 'Удалено вложение',
        meta: { id: attachmentId },
      });
    } catch (error) {
      console.error('Ошибка при удалении файла:', error);
      toast.error('Ошибка удаления файла', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [deleteAttachmentMutation]);

  const handleAttachmentView = useCallback((attachment: Attachment) => {
    try {
      // Находим индекс вложения в списке
      const index = transactionAttachments.findIndex(att => att.id === attachment.id);
      
      if (index !== -1) {
        setCurrentAttachmentIndex(index);
        setIsAttachmentViewerOpen(true);
      } else {
        toast.error('Вложение не найдено', {
          description: 'Вложение не найдено в списке',
          duration: 3000,
        });
      }
      
      useHistoryStore.getState().log({
        type: 'attachment:upload',
        title: 'Просмотрено вложение',
        meta: { name: attachment.originalName, id: attachment.id },
      });
    } catch (error) {
      console.error('Ошибка при просмотре файла:', error);
      toast.error('Ошибка просмотра файла', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [transactionAttachments]);

  const handleAttachmentDownload = useCallback(async (attachment: Attachment) => {
    
    try {
      // Используем новый удобный метод
      await attachmentApi.downloadAttachmentInBrowser(attachment);
      
      toast.success('Файл скачан', {
        description: `Файл "${attachment.originalName}" скачан`,
        duration: 3000,
      });
      
      useHistoryStore.getState().log({
        type: 'attachment:upload', // Используем существующий тип
        title: 'Скачано вложение',
        meta: { name: attachment.originalName, id: attachment.id },
      });
    } catch (error) {
      console.error('Ошибка при скачивании файла:', error);
      toast.error('Ошибка скачивания файла', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, []);

  // Обработчики фильтрации
  const handleFiltersChange = useCallback((newFilters: Partial<TransactionFilters>) => {
    console.log('🔄 Filters changing:', newFilters);
    setFilters({ ...newFilters, page: 1 }); // Сбрасываем страницу при изменении фильтров
  }, [setFilters]);

  const handleFiltersReset = useCallback(() => {
    resetFilters();
  }, [resetFilters]);

  const handlePageChange = useCallback((page: number) => {
    setFilters({ page });
  }, [setFilters]);

  const handleItemsPerPageChange = useCallback((limit: number) => {
    setFilters({ limit, page: 1 });
  }, [setFilters]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    // Для infinite query нужно перезапустить запрос
    if (viewMode === 'infinite') {
      // React Query автоматически обновит данные при изменении ключей запроса
      setFilters({ page: 1 });
    } else {
      setFilters({ page: 1 });
    }
  }, [viewMode, setFilters]);

  const handlePresetSelect = useCallback((preset: FilterPreset) => {
    applyPreset(preset.id);
  }, [applyPreset]);

  const handlePresetSave = useCallback((name: string) => {
    savePreset(name);
    toast.success('Пресет сохранен', {
      description: `Пресет "${name}" успешно сохранен`,
      duration: 3000,
    });
  }, [savePreset]);

  const handlePresetUpdate = useCallback((id: string, name: string, description?: string) => {
    updatePreset(id, name, description);
    toast.success('Пресет обновлен', {
      description: `Пресет "${name}" успешно обновлен`,
      duration: 3000,
    });
  }, [updatePreset]);

  const handlePresetDelete = useCallback((id: string) => {
    const preset = presets.find(p => p.id === id);
    if (preset) {
      deletePreset(id);
      toast.success('Пресет удален', {
        description: `Пресет "${preset.name}" удален`,
        duration: 3000,
      });
    }
  }, [presets, deletePreset]);

  const handlePresetSetDefault = useCallback((id: string) => {
    setDefaultPreset(id);
    toast.success('Пресет установлен по умолчанию', {
      description: 'Пресет установлен как основной',
      duration: 3000,
    });
  }, [setDefaultPreset]);

  // Мемоизированные обработчики для диалогов
  const handleViewModeChange = useCallback((value: string) => {
    setViewMode(value as 'list' | 'infinite');
    setFilters({ page: 1 });
  }, [setFilters]);

  const handleAddDialogCancel = useCallback(() => {
    setIsAddDialogOpen(false);
    setTransactionAttachments([]);
  }, []);

  const handleEditDialogCancel = useCallback(() => {
    setIsEditDialogOpen(false);
    setSelectedTransaction(null);
    setTransactionAttachments([]);
  }, []);

  const handleDeleteDialogCancel = useCallback(() => {
    setTransactionToDelete(null);
  }, []);


  const handleAttachmentViewFromDialog = useCallback((attachments: Attachment[], currentIndex: number) => {
    setTransactionAttachments(attachments);
    setCurrentAttachmentIndex(currentIndex);
    setIsAttachmentViewerOpen(true);
  }, []);

  const handleEditTransactionSubmit = useCallback(async (data: CreateTransactionData) => {
    if (!selectedTransaction) return;
    
    try {
      // Собираем ID вложений
      const attachmentIds = transactionAttachments.map(att => att.id);
      
      await updateTransactionMutation.mutateAsync({ 
        id: selectedTransaction.id, 
        ...data,
        attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined
      });
      
      toast.success('Операция обновлена', {
        description: `Операция "${data.description}" успешно изменена`,
        duration: 3000,
      });
      
      // Очищаем вложения после редактирования
      setTransactionAttachments([]);
      setIsEditDialogOpen(false);
      setSelectedTransaction(null);
    } catch (error) {
      console.error('Ошибка при обновлении операции:', error);
      toast.error('Ошибка обновления операции', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
        duration: 5000,
      });
    }
  }, [selectedTransaction, updateTransactionMutation, transactionAttachments]);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Операции</h1>
          <p className="text-muted-foreground">
            Управление вашими финансовыми операциями
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleExportPdf}>
            <Download className="mr-2 h-4 w-4" />
            Экспорт PDF
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Добавить операцию
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Добавить операцию</DialogTitle>
              </DialogHeader>
              <TransactionForm
                onSubmit={handleAddTransaction}
                onCancel={handleAddDialogCancel}
                isLoading={createTransactionMutation.isPending}
                initialData={{ attachments: transactionAttachments }}
                onAttachmentUpload={handleAttachmentUpload}
                onAttachmentRemove={handleAttachmentRemove}
                onAttachmentView={handleAttachmentView}
                onAttachmentDownload={handleAttachmentDownload}
                transactionId={undefined} // Для новой транзакции
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Фильтры */}
      <TransactionFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onReset={handleFiltersReset}
        onSavePreset={handlePresetSave}
        categories={categories || []}
        accounts={accounts || []}
        tags={[]}
      />

      {/* Пресеты фильтров */}
      <FilterPresets
        presets={presets}
        activePreset={activePresetId || undefined}
        onPresetSelect={handlePresetSelect}
        onPresetSave={handlePresetSave}
        onPresetUpdate={(id, name) => handlePresetUpdate(id, name)}
        onPresetDelete={handlePresetDelete}
        onPresetSetDefault={handlePresetSetDefault}
        isLoading={isLoading}
      />

      {/* Режимы просмотра */}
      <Tabs value={viewMode} onValueChange={handleViewModeChange}>
        <TabsList>
          <TabsTrigger value="list">Список</TabsTrigger>
          <TabsTrigger value="infinite">Бесконечный скролл</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <TransactionList
            transactions={transactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
            onView={handleViewTransaction}
          />
          
          {/* Пагинация */}
          <DataPagination
            currentPage={filters.page || 1}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={filters.limit ?? itemPerPage}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            isLoading={isLoading}
          />
        </TabsContent>

        <TabsContent value="infinite" className="space-y-4">
          <TransactionInfiniteList
            transactions={allTransactions}
            hasMore={hasNextPage || false}
            isLoading={isFetchingNextPage}
            onLoadMore={handleLoadMore}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
            onView={handleViewTransaction}
            onRefresh={handleRefresh}
          />
        </TabsContent>
      </Tabs>

      {/* Диалог редактирования */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактировать операцию</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <TransactionForm
              onSubmit={handleEditTransactionSubmit}
              onCancel={handleEditDialogCancel}
              isLoading={updateTransactionMutation.isPending}
              initialData={{
                ...selectedTransaction,
                attachments: transactionAttachments
              }}
              onAttachmentUpload={handleAttachmentUpload}
              onAttachmentRemove={handleAttachmentRemove}
              onAttachmentView={handleAttachmentView}
              onAttachmentDownload={handleAttachmentDownload}
              transactionId={selectedTransaction.id} // Для редактирования
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Диалог подтверждения удаления */}
      <ConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Удалить операцию"
        description={`Вы уверены, что хотите удалить операцию "${transactionToDelete?.description}"? Это действие нельзя отменить.`}
        confirmText="Удалить"
        cancelText="Отмена"
        variant="destructive"
        onConfirm={handleConfirmDelete}
        onCancel={handleDeleteDialogCancel}
        isLoading={deleteTransactionMutation.isPending}
      />

      {/* Диалог просмотра транзакции */}
      <TransactionViewDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        transaction={transactionToView}
        onEdit={handleEditTransaction}
        onAttachmentView={handleAttachmentViewFromDialog}
      />

      {/* Просмотр вложений */}
      <AttachmentViewer
        open={isAttachmentViewerOpen}
        onOpenChange={setIsAttachmentViewerOpen}
        attachments={transactionAttachments}
        currentIndex={currentAttachmentIndex}
        onIndexChange={setCurrentAttachmentIndex}
        onDownload={handleAttachmentDownload}
      />
    </div>
  );
});

const TransactionsPage = withErrorBoundary(TransactionsPageComponent);

export default TransactionsPage;
