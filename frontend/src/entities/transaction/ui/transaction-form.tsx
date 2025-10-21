import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { CalendarIcon, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/shared/lib/utils';
import type { CreateTransactionData, TransactionFormData } from '../model/transaction-types';
import { FileUpload } from '../../attachment/ui/file-upload';
import { type Attachment } from '../../attachment/model/attachment-types';
import { withErrorBoundary } from '@/shared/components/error-boundary';
import { categoryApi } from '../../category/api/category-api';
import { accountApi } from '../../account/api/account-api';
import { getIconComponent } from '@/shared/lib/icon-utils';
import { getAccountIcon } from '../../account/lib/helpers';

// Схема валидации
const transactionSchema = z.object({
  amount: z.number().min(0.01, 'Сумма должна быть больше 0').positive('Сумма не может быть отрицательной'),
  description: z.string().min(1, 'Описание обязательно'),
  type: z.enum(['income', 'expense', 'transfer']),
  categoryId: z.string().min(1, 'Выберите категорию'),
  accountId: z.string().min(1, 'Выберите счет'),
  date: z.string().min(1, 'Выберите дату'),
  tags: z.array(z.string()).optional(),
});

type TransactionFormSchema = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  onSubmit: (data: CreateTransactionData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<TransactionFormData>;
  onAttachmentUpload?: (data: unknown) => void;
  onAttachmentRemove?: (attachmentId: string) => void;
  onAttachmentView?: (attachment: Attachment) => void;
  onAttachmentDownload?: (attachment: Attachment) => void;
  transactionId?: string;
}

const TransactionFormComponent = ({ 
  onSubmit, 
  onCancel,
  isLoading = false,
  initialData,
  onAttachmentUpload,
  onAttachmentRemove,
  onAttachmentView,
  onAttachmentDownload,
  transactionId
}: TransactionFormProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialData?.date ? new Date(initialData.date) : new Date()
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    initialData?.date ? new Date(initialData.date).toTimeString().slice(0, 5) : new Date().toTimeString().slice(0, 5)
  );
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [newTag, setNewTag] = useState('');
  
  // Получаем вложения из initialData
  const attachments = initialData?.attachments || [];
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TransactionFormSchema>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      description: initialData?.description || '',
      type: initialData?.type || 'expense',
      categoryId: initialData?.categoryId || '',
      accountId: initialData?.accountId || '',
      date: initialData?.date || new Date().toISOString().split('T')[0],
      tags: initialData?.tags || [],
    },
  });

  const transactionType = watch('type');

  const handleFormSubmit = (data: TransactionFormSchema) => {
    // Объединяем дату и время
    let finalDate = data.date;
    if (selectedDate) {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const dateWithTime = new Date(selectedDate);
      dateWithTime.setHours(hours, minutes, 0, 0);
      finalDate = dateWithTime.toISOString();
    }
    
    onSubmit({
      ...data,
      date: finalDate,
      tags,
    });
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Получаем данные с API
  const { data: categoriesData } = categoryApi.getCategories();
  const { data: accountsData } = accountApi.getAccounts();

  const categories = categoriesData || [];
  const accounts = accountsData || [];

  // Фильтруем категории по типу операции и показываем только активные
  const filteredCategories = categories.filter(cat => 
    (transactionType === 'income' ? cat.type === 'income' : cat.type === 'expense') &&
    cat.isActive !== false
  );

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardDescription>
          Заполните форму для добавления новой финансовой операции
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Тип операции */}
          <div className="space-y-2">
            <Label htmlFor="type">Тип операции</Label>
            <Select
              value={transactionType}
              onValueChange={(value) => setValue('type', value as 'income' | 'expense' | 'transfer')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите тип операции" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Доход</SelectItem>
                <SelectItem value="expense">Расход</SelectItem>
                <SelectItem value="transfer">Перевод</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-600">{errors.type.message}</p>
            )}
          </div>

          {/* Сумма */}
          <div className="space-y-2">
            <Label htmlFor="amount">Сумма</Label>
            <Input
              id="amount"
              type="number"
              step="1"
              placeholder="0.00"
              onKeyDown={(e) => {
                // Блокируем ввод знака минус
                if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                  e.preventDefault();
                }
              }}
              {...register('amount', { valueAsNumber: true })}
            />
            {errors.amount && (
              <p className="text-sm text-red-600">{errors.amount.message}</p>
            )}
          </div>

          {/* Описание */}
          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              placeholder="Опишите операцию..."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Категория */}
          <div className="space-y-2">
            <Label htmlFor="categoryId">Категория</Label>
            <Select
              value={watch('categoryId')}
              onValueChange={(value) => setValue('categoryId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите категорию" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.length === 0 ? (
                  <SelectItem value="no-categories" disabled>
                    Нет доступных категорий
                  </SelectItem>
                ) : (
                  filteredCategories.map((category) => {
                    const IconComponent = category.icon ? getIconComponent(category.icon) : null;
                    
                    return (
                      <SelectItem key={category.id} value={category.id}>
                        <div className={`flex items-center gap-1`}>
                          {IconComponent && (
                            <div style={{ color: category.color }} >
                              <IconComponent className="h-4 w-4" />
                            </div>
                          )}
                          <span>{category.name}</span>
                        </div>
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-sm text-red-600">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Счет */}
          <div className="space-y-2">
            <Label htmlFor="accountId">Счет</Label>
            <Select
              value={watch('accountId')}
              onValueChange={(value) => setValue('accountId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите счет" />
              </SelectTrigger>
              <SelectContent>
                {accounts.length === 0 ? (
                  <SelectItem value="no-accounts" disabled>
                    Нет доступных счетов
                  </SelectItem>
                ) : (
                  accounts
                    .filter(account => account.isActive !== false)
                    .map((account) => {
                      const IconComponent = getAccountIcon(account.type);
                      
                      return (
                        <SelectItem key={account.id} value={account.id}>
                          <div className="flex items-center space-x-2">
                            <IconComponent className="h-4 w-4" />
                            <span>{account.name}</span>
                            <span className="text-sm text-muted-foreground">
                              ({account.balance?.toLocaleString('ru-RU')} ₽)
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })
                )}
              </SelectContent>
            </Select>
            {errors.accountId && (
              <p className="text-sm text-red-600">{errors.accountId.message}</p>
            )}
          </div>

          {/* Дата и время */}
          <div className="space-y-2">
            <Label>Дата и время операции</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Дата */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Дата</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP", { locale: ru }) : "Выберите дату"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              {/* Время */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Время</Label>
                <Input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Теги */}
          <div className="space-y-2">
            <Label>Теги</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-md"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 hover:text-blue-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Добавить тег"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Вложения */}
          {onAttachmentUpload && (
            <div className="space-y-2">
              <Label>Вложения</Label>
              <FileUpload
                onUpload={onAttachmentUpload}
                onRemove={onAttachmentRemove}
                onView={onAttachmentView}
                onDownload={onAttachmentDownload}
                attachments={attachments}
                maxFiles={5}
                disabled={isLoading}
                transactionId={transactionId}
              />
            </div>
          )}

          {/* Кнопки */}
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export const TransactionForm = withErrorBoundary(TransactionFormComponent);
