import { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { TransactionList } from '@/entities/transaction/ui/transaction-list';
import { transactionApi } from '@/entities/transaction/api/transaction-api';
import { DataPagination } from '@/shared/components/data-pagination';
import { useTransactionFilterStore } from '@/entities/filter/model/transaction-filter-store';
import { TransactionFiltersComponent } from '@/entities/filter/ui/transaction-filters';
import { categoryApi } from '@/entities/category/api/category-api';
import { accountApi } from '@/entities/account/api/account-api';
import { Printer, ArrowLeft } from 'lucide-react';

const TransactionsPrintPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const printRef = useRef<HTMLDivElement>(null);
  
  // Используем store для управления состоянием
  const {
    filters,
    setFilters,
  } = useTransactionFilterStore();

  // Получаем данные для фильтров
  const { data: categories } = categoryApi.getCategories();
  const { data: accounts } = accountApi.getAccounts();

  // Преобразуем фильтры для API
  const apiFilters = {
    type: filters.type === 'all' ? undefined : filters.type,
    categoryId: filters.categoryId,
    accountId: filters.accountId,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    search: filters.search,
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
  };

  // Получаем данные с пагинацией из store
  const { data: transactionsData, isLoading } = transactionApi.getTransactions(apiFilters, filters.page || 1, filters.limit);
  const transactions = transactionsData?.list || [];
  const totalPages = transactionsData?.pagination?.totalPages || 1;
  const totalItems = transactionsData?.pagination?.total || 0;

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    // Инициализируем фильтры из URL параметров
    const urlFilters = {
      type: searchParams.get('type') as 'all' | 'income' | 'expense' | 'transfer' | undefined || 'all',
      categoryId: searchParams.get('categoryId') || undefined,
      accountId: searchParams.get('accountId') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      search: searchParams.get('search') || undefined,
      sortBy: (searchParams.get('sortBy') as 'date' | 'amount' | 'description' | 'category') || 'date',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
      page: 1,
      limit: 20,
    };

    // Применяем фильтры из URL
    setFilters(urlFilters);

    // Автоматически запускаем печать при загрузке
    const timer = setTimeout(() => {
      handlePrint()
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchParams, setFilters]);

  const handleGoBack = () => {
    navigate('/transactions');
  };

  const handlePageChange = (page: number) => {
    setFilters({ page });
  };

  const handleItemsPerPageChange = (limit: number) => {
    setFilters({ limit, page: 1 }); // Сбрасываем на первую страницу
  };

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters({ ...newFilters, page: 1 }); // Сбрасываем страницу при изменении фильтров
  };

  return (
    <div ref={printRef} className="p-6">
      <style>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
          /* Убираем стандартные заголовки и колонтитулы браузера */
          marks: none;
          @top-left { content: none; }
          @top-center { content: none; }
          @top-right { content: none; }
          @bottom-left { content: none; }
          @bottom-center { content: none; }
          @bottom-right { content: none; }
        }
        
        @media print {
          body { 
            margin: 0; 
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Отчет по операциям</h1>
        <p className="text-sm text-gray-600">
          Сгенерировано: {new Date().toLocaleDateString('ru-RU')}
        </p>
        <p className="text-sm text-gray-500">
          Показано {transactions.length} из {totalItems} операций (страница {filters.page || 1} из {totalPages})
        </p>
        <div className="no-print bg-blue-50 p-3 rounded-md mt-4">
          <p className="text-sm text-blue-800">
            <strong>Совет для качественной печати:</strong>
          </p>
          <ul className="text-sm text-blue-800 mt-2 space-y-1">
            <li>• В диалоге печати откройте "Дополнительные настройки" и отключите "Поля"</li>
            <li>• Отключите расширения браузера (AdBlock, uBlock и др.) для корректного отображения</li>
            <li>• Используйте режим инкогнито для печати без расширений</li>
          </ul>
        </div>
        
        {/* Кнопки управления */}
        <div className="no-print flex justify-between gap-3 mt-4">
          <Button onClick={handleGoBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад к операциям
          </Button>
          <Button onClick={handlePrint} variant="outline">
            <Printer className="mr-2 h-4 w-4" />
            Печать снова
          </Button>
        </div>
      </div>

      {/* Фильтры */}
      <div className="no-print mb-6">
        <TransactionFiltersComponent
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onReset={() => setFilters({ page: 1, limit: 20 })}
          onSavePreset={() => {}} // Не нужны пресеты на печатной странице
          categories={categories || []}
          accounts={accounts || []}
          tags={[]} // Теги не нужны для печати
        />
      </div>

      <TransactionList
        transactions={transactions}
        onEdit={() => {}}
        onDelete={() => {}}
        onView={() => {}}
      />

      {/* Пагинация */}
      <div className="no-print mt-6">
        <DataPagination
          currentPage={filters.page || 1}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={filters.limit || 20}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default TransactionsPrintPage;
