import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { Badge } from '@/shared/components/ui/badge';
import { 
  CalendarIcon, 
  Filter, 
  X, 
  Search,
  Save,
  Plus,
  Tag,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/shared/lib/utils';
import { type TransactionFilters, DATE_RANGES, AMOUNT_RANGES, SORT_OPTIONS } from '../model/filter-types';

interface TransactionFiltersProps {
  filters: TransactionFilters;
  onFiltersChange: (filters: Partial<TransactionFilters>) => void;
  onReset: () => void;
  onSavePreset?: (name: string) => void;
  categories?: Array<{ id: string; name: string; type: string }>;
  accounts?: Array<{ id: string; name: string; type: string }>;
  tags?: string[];
}

export const TransactionFiltersComponent = ({
  filters,
  onFiltersChange,
  onReset,
  onSavePreset,
  categories = [],
  accounts = [],
  tags = [],
}: TransactionFiltersProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  // Локальные состояния убраны — всё храним в filters (store)
  const [presetName, setPresetName] = useState('');
  // Для добавления тега используем неконтролируемый input через ref
  const newTagInputRef = useRef<HTMLInputElement>(null);

  const handleDateRangeChange = (range: string) => {
    if (range === 'custom') {
      onFiltersChange({ ...filters, dateRange: 'custom' });
      return;
    }

    if (range === 'date') {
      // Для конкретной даты очищаем диапазон и показываем выбор даты
      onFiltersChange({ 
        ...filters, 
        dateRange: 'date',
        dateFrom: undefined,
        dateTo: undefined
      });
      return;
    }

    const dateRange = DATE_RANGES[range];
    if (dateRange) {
      const newFilters = {
        ...filters,
        dateRange: range as 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom',
        dateFrom: dateRange.from.toISOString().split('T')[0],
        dateTo: dateRange.to.toISOString().split('T')[0],
      };
      onFiltersChange(newFilters);
    }
  };

  const handleAmountRangeChange = (range: string) => {
    if (range === 'custom') {
      onFiltersChange({ ...filters, amountRange: 'custom' });
      return;
    }

    if (range === 'all') {
      onFiltersChange({ 
        ...filters, 
        amountRange: 'all',
        amountMin: undefined,
        amountMax: undefined
      });
      return;
    }

    const amountRange = AMOUNT_RANGES[range];
    if (amountRange) {
      const newFilters = {
        ...filters,
        amountRange: range as 'all' | 'small' | 'medium' | 'large' | 'very_large' | 'custom',
        amountMin: amountRange.min,
        amountMax: amountRange.max === Infinity ? undefined : amountRange.max,
      };
      onFiltersChange(newFilters);
    }
  };

  const handleSortChange = (sortValue: string) => {
    const sortOption = SORT_OPTIONS.find(option => option.value === sortValue);
    if (sortOption) {
      onFiltersChange({
        ...filters,
        sortBy: sortOption.sortBy,
        sortOrder: sortOption.sortOrder,
      });
    }
  };

  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    onFiltersChange({ ...filters, tags: newTags });
  };

  const handleCategoryToggle = (categoryId: string) => {
    const currentCategories = filters.categoryIds || [];
    const newCategories = currentCategories.includes(categoryId)
      ? currentCategories.filter(id => id !== categoryId)
      : [...currentCategories, categoryId];
    
    onFiltersChange({ ...filters, categoryIds: newCategories });
  };

  const handleAccountToggle = (accountId: string) => {
    const currentAccounts = filters.accountIds || [];
    const newAccounts = currentAccounts.includes(accountId)
      ? currentAccounts.filter(id => id !== accountId)
      : [...currentAccounts, accountId];
    
    onFiltersChange({ ...filters, accountIds: newAccounts });
  };

  

  const removeTag = (tagToRemove: string) => {
    const currentTags = filters.tags || [];
    onFiltersChange({ ...filters, tags: currentTags.filter(tag => tag !== tagToRemove) });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.type && filters.type !== 'all') count++;
    if (filters.dateFrom || filters.dateTo) count++;
    if (filters.amountMin || filters.amountMax) count++;
    if (filters.categoryIds && filters.categoryIds.length > 0) count++;
    if (filters.accountIds && filters.accountIds.length > 0) count++;
    if (filters.tags && filters.tags.length > 0) count++;
    if (filters.search) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Фильтры
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Настройте параметры поиска и фильтрации
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            {activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={onReset}>
                <X className="mr-2 h-4 w-4" />
                Сбросить
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Свернуть' : 'Развернуть'}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="space-y-6">
          {/* Поиск */}
          <div className="space-y-2">
            <Label htmlFor="search">Поиск</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Поиск по описанию..."
                value={filters.search || ''}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Тип операции */}
            <div className="space-y-2">
              <Label>Тип операции</Label>
              <Select
                value={filters.type || 'all'}
                onValueChange={(value) => onFiltersChange({ ...filters, type: value as 'income' | 'expense' | 'transfer' | 'all' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все операции</SelectItem>
                  <SelectItem value="income">Доходы</SelectItem>
                  <SelectItem value="expense">Расходы</SelectItem>
                  <SelectItem value="transfer">Переводы</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Диапазон дат */}
            <div className="space-y-2">
              <Label>Период</Label>
              <Select
                value={filters.dateRange || 'month'}
                onValueChange={handleDateRangeChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Сегодня</SelectItem>
                  <SelectItem value="week">Неделя</SelectItem>
                  <SelectItem value="month">Месяц</SelectItem>
                  <SelectItem value="quarter">Квартал</SelectItem>
                  <SelectItem value="year">Год</SelectItem>
                  <SelectItem value="date">Конкретная дата</SelectItem>
                  <SelectItem value="custom">Произвольный</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Диапазон сумм */}
            <div className="space-y-2">
              <Label>Сумма</Label>
              <Select
                value={filters.amountRange || 'all'}
                onValueChange={handleAmountRangeChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Любая сумма</SelectItem>
                  <SelectItem value="small">До 1,000 ₽</SelectItem>
                  <SelectItem value="medium">1,000 - 10,000 ₽</SelectItem>
                  <SelectItem value="large">10,000 - 100,000 ₽</SelectItem>
                  <SelectItem value="very_large">Свыше 100,000 ₽</SelectItem>
                  <SelectItem value="custom">Произвольный</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Конкретная дата */}
          {filters.dateRange === 'date' && (
            <div className="space-y-2">
              <Label>Выберите дату</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !filters.dateFrom && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? format(new Date(filters.dateFrom + 'T00:00:00'), "PPP", { locale: ru }) : "Выберите дату"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateFrom ? new Date(filters.dateFrom + 'T00:00:00') : undefined}
                    onSelect={(date) => {
                      if (date) {
                        // Используем локальную дату без конвертации в UTC
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const day = String(date.getDate()).padStart(2, '0');
                        const dateString = `${year}-${month}-${day}`;
                        
                        onFiltersChange({ 
                          ...filters, 
                          dateFrom: dateString,
                          dateTo: dateString,
                          dateRange: 'custom' // Устанавливаем custom, так как это конкретная дата
                        });
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          {/* Произвольные даты */}
          {filters.dateRange === 'custom' && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>От даты</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.dateFrom && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateFrom ? format(new Date(filters.dateFrom + 'T00:00:00'), "PPP", { locale: ru }) : "Выберите дату"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateFrom ? new Date(filters.dateFrom + 'T00:00:00') : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          const dateString = `${year}-${month}-${day}`;
                          onFiltersChange({ ...filters, dateFrom: dateString });
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>До даты</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.dateTo && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateTo ? format(new Date(filters.dateTo + 'T00:00:00'), "PPP", { locale: ru }) : "Выберите дату"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateTo ? new Date(filters.dateTo + 'T00:00:00') : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          const dateString = `${year}-${month}-${day}`;
                          onFiltersChange({ ...filters, dateTo: dateString });
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}

          {/* Произвольные суммы */}
          {filters.amountRange === 'custom' && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amountMin">Минимальная сумма</Label>
                <Input
                  id="amountMin"
                  type="number"
                  placeholder="0"
                  value={filters.amountMin || ''}
                  onChange={(e) => onFiltersChange({ 
                    ...filters, 
                    amountMin: e.target.value ? Number(e.target.value) : undefined 
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amountMax">Максимальная сумма</Label>
                <Input
                  id="amountMax"
                  type="number"
                  placeholder="1000000"
                  value={filters.amountMax || ''}
                  onChange={(e) => onFiltersChange({ 
                    ...filters, 
                    amountMax: e.target.value ? Number(e.target.value) : undefined 
                  })}
                />
              </div>
            </div>
          )}

          {/* Категории */}
          {categories.length > 0 && (
            <div className="space-y-2">
              <Label>Категории</Label>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge
                    key={category.id}
                    variant={filters.categoryIds?.includes(category.id) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleCategoryToggle(category.id)}
                  >
                    {category.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Счета */}
          {accounts.length > 0 && (
            <div className="space-y-2">
              <Label>Счета</Label>
              <div className="flex flex-wrap gap-2">
                {accounts.map((account) => (
                  <Badge
                    key={account.id}
                    variant={filters.accountIds?.includes(account.id) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleAccountToggle(account.id)}
                  >
                    {account.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Теги */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Теги
            </Label>
            
            {/* Выбранные теги */}
            {filters.tags && filters.tags.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Выбранные теги:</Label>
                <div className="flex flex-wrap gap-2">
                  {filters.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="default"
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => removeTag(tag)}
                    >
                      {tag}
                      <X className="ml-1 h-3 w-3" />
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Доступные теги */}
            {tags.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Доступные теги:</Label>
                <div className="flex flex-wrap gap-2">
                  {tags
                    .filter(tag => !filters.tags?.includes(tag))
                    .map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                        onClick={() => handleTagToggle(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                </div>
              </div>
            )}

            {/* Добавление нового тега */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Добавить тег:</Label>
              <div className="flex gap-2">
                <Input
                  ref={newTagInputRef}
                  placeholder="Введите название тега"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const value = newTagInputRef.current?.value?.trim();
                      if (value) {
                        onFiltersChange({ ...filters, tags: [...(filters.tags || []), value] });
                        if (newTagInputRef.current) newTagInputRef.current.value = '';
                      }
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={() => {
                  const value = newTagInputRef.current?.value?.trim();
                  if (value) {
                    onFiltersChange({ ...filters, tags: [...(filters.tags || []), value] });
                    if (newTagInputRef.current) newTagInputRef.current.value = '';
                  }
                }}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Сортировка */}
          <div className="space-y-2">
            <Label>Сортировка</Label>
            <Select
              value={`${filters.sortBy || 'date'}-${filters.sortOrder || 'desc'}`}
              onValueChange={handleSortChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Сохранение пресета */}
          {onSavePreset && (
            <div className="flex space-x-2">
              <Input
                placeholder="Название пресета"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={() => {
                  if (presetName.trim()) {
                    onSavePreset(presetName.trim());
                    setPresetName('');
                  }
                }}
                disabled={!presetName.trim()}
              >
                <Save className="mr-2 h-4 w-4" />
                Сохранить
              </Button>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};

