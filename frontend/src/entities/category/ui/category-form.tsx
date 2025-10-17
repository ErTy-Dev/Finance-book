import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Switch } from '@/shared/components/ui/switch';
import type { CreateCategoryData, Category } from '../model/category-types';
import { colorOptions, iconOptions } from '../const';
import { getIconComponent } from '@/shared/lib/icon-utils';

// Схема валидации
const categorySchema = z.object({
  name: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
  type: z.enum(['income', 'expense']),
  parentId: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  isActive: z.boolean().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  onSubmit: (data: CreateCategoryData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<Category>;
  parentCategories?: Category[];
  defaultType?: 'income' | 'expense';
  defaultParentId?: string;
}

export const CategoryForm = ({ 
  onSubmit, 
  onCancel, 
  isLoading = false,
  initialData,
  parentCategories = [],
  defaultType,
  defaultParentId
}: CategoryFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      type: initialData?.type || defaultType || 'expense',
      parentId: initialData?.parentId || defaultParentId || '',
      color: initialData?.color || '#3B82F6',
      icon: initialData?.icon || '',
      isActive: initialData?.isActive ?? true,
    },
  });


  const categoryType = watch('type');

  const handleFormSubmit = (data: CategoryFormData) => {
    onSubmit({
      ...data,
      parentId: data.parentId || undefined,
    });
  };


  // Фильтруем родительские категории по типу (исключаем только текущую редактируемую категорию)
  const filteredParentCategories = parentCategories.filter(cat => 
    cat.type === categoryType && 
    cat.id !== initialData?.id
  );

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>
          {initialData ? 'Редактировать категорию' : 'Создать категорию'}
        </CardTitle>
        <CardDescription>
          {initialData 
            ? 'Измените данные категории' 
            : 'Заполните форму для создания новой категории'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Предварительный просмотр */}
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <Label className="text-sm font-medium text-muted-foreground mb-2 block">Предварительный просмотр</Label>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              {(() => {
                const iconValue = watch('icon');
                const IconComponent = iconValue ? getIconComponent(iconValue) : null;
                return IconComponent ? (
                  <div style={{ color: watch('color') }}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                ) : (
                  <div 
                    className="h-5 w-5 rounded-full" 
                    style={{ backgroundColor: watch('color') }}
                  />
                );
              })()}
              <span className="font-medium">{watch('name') || 'Название категории'}</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                watch('type') === 'income' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {watch('type') === 'income' ? 'Доход' : 'Расход'}
              </span>
              {watch('isActive') ? (
                <span className="text-green-600 text-xs">✓ Активна</span>
              ) : (
                <span className="text-red-600 text-xs">✗ Неактивна</span>
              )}
            </div>
          </div>
          {watch('description') && (
            <p className="text-sm text-muted-foreground mt-2">{watch('description')}</p>
          )}
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Тип категории */}
          <div className="space-y-2">
            <Label htmlFor="type">Тип категории</Label>
            <Select
              value={categoryType}
              onValueChange={(value) => setValue('type', value as 'income' | 'expense')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите тип категории" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Доход</SelectItem>
                <SelectItem value="expense">Расход</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-600">{errors.type.message}</p>
            )}
          </div>

          {/* Название */}
          <div className="space-y-2">
            <Label htmlFor="name">Название</Label>
            <Input
              id="name"
              placeholder="Введите название категории"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Описание */}
          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              placeholder="Описание категории (необязательно)"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Родительская категория */}
          <div className="space-y-2">
            <Label htmlFor="parentId">Родительская категория</Label>
            <Select
              value={watch('parentId') || 'none'}
              onValueChange={(value) => setValue('parentId', value === 'none' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите родительскую категорию (необязательно)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Без родительской категории</SelectItem>
                {filteredParentCategories.length === 0 ? (
                  <SelectItem value="no-parents" disabled>
                    Нет доступных родительских категорий
                  </SelectItem>
                ) : (
                  filteredParentCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Цвет */}
          <div className="space-y-2">
            <Label>Цвет</Label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Выбранный:</span>
                <div 
                  className="w-6 h-6 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: watch('color') }}
                />
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                    watch('color') === color.value ? 'border-gray-900 ring-2 ring-gray-400' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => setValue('color', color.value)}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Иконка */}
          <div className="space-y-2">
            <Label>Иконка</Label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Выбранная:</span>
                <div className="flex items-center space-x-2 p-2 border rounded-md bg-gray-50">
                  {watch('icon') ? (
                    <>
                      {(() => {
                        const iconValue = watch('icon');
                        const IconComponent = iconValue ? getIconComponent(iconValue) : null;
                        return IconComponent ? (
                          <IconComponent className="h-4 w-4" />
                        ) : (
                          <div className="h-4 w-4 rounded-full bg-gray-300" />
                        );
                      })()}
                      <span className="text-sm">{iconOptions.find(opt => opt.value === watch('icon'))?.name || 'Неизвестная'}</span>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">Не выбрана</span>
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {iconOptions.map((icon) => {
                const IconComponent = getIconComponent(icon.value);
                return (
                  <button
                    key={icon.value}
                    type="button"
                    className={`p-3 rounded-md border transition-all hover:scale-105 flex flex-col items-center space-y-1 ${
                      watch('icon') === icon.value 
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                        : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                    }`}
                    onClick={() => setValue('icon', icon.value)}
                    title={icon.name}
                  >
                    {IconComponent ? (
                      <IconComponent className="h-4 w-4" />
                    ) : (
                      <div className="h-4 w-4 rounded-full bg-gray-300" />
                    )}
                    <span className="text-xs text-center">{icon.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Статус активности */}
          <div className="space-y-2">
            <Label>Статус</Label>
            <div className="flex items-center space-x-3">
              <Switch
                id="isActive"
                checked={watch('isActive')}
                onCheckedChange={(checked) => setValue('isActive', checked)}
              />
              <Label htmlFor="isActive" className="text-sm">
                Категория активна
              </Label>
            </div>
          </div>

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

