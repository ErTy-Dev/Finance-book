import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Switch } from '@/shared/components/ui/switch';
import { type CreateAccountData, type Account, type AccountType, ACCOUNT_TYPES, ACCOUNT_COLORS, CURRENCIES } from '../model/account-types';

const schema = z.object({
  name: z.string().min(1, 'Введите название счета'),
  type: z.enum(['cash', 'card', 'bank', 'savings', 'investment', 'crypto', 'other'] as const),
  balance: z.number().min(0, 'Баланс не может быть отрицательным'),
  currency: z.string().min(1, 'Выберите валюту'),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  isActive: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

interface AccountFormProps {
  initial?: Partial<Account>;
  onSubmit: (data: CreateAccountData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const AccountForm = ({ initial, onSubmit, onCancel, isLoading }: AccountFormProps) => {
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name || '',
      type: (initial?.type as AccountType) || 'cash',
      balance: initial?.balance || 0,
      currency: initial?.currency || 'RUB',
      description: initial?.description || '',
      color: initial?.color || '#3B82F6',
      icon: initial?.icon || '',
      isActive: initial?.isActive ?? true,
    },
  });

  const selectedColor = watch('color');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initial ? 'Редактировать счет' : 'Создать счет'}</CardTitle>
        <CardDescription>Укажите параметры вашего счета или кошелька</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((v) => onSubmit({ ...v, isActive: v.isActive ?? true }))}
        >
          <div className="space-y-2">
            <Label>Название счета</Label>
            <Input {...register('name')} placeholder="Например, Основная карта" />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Тип счета</Label>
              <Select
                defaultValue={initial?.type || 'cash'}
                onValueChange={(value) => setValue('type', value as AccountType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACCOUNT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Валюта</Label>
              <Select
                defaultValue={initial?.currency || 'RUB'}
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Начальный баланс</Label>
            <Input
              type="number"
              step="0.01"
              {...register('balance', { valueAsNumber: true })}
              placeholder="0.00"
            />
            {errors.balance && <p className="text-sm text-red-600">{errors.balance.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Описание (необязательно)</Label>
            <Textarea
              {...register('description')}
              placeholder="Краткое описание счета"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Цвет</Label>
              <div className="flex flex-wrap gap-2">
                {ACCOUNT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedColor === color ? 'border-gray-900' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setValue('color', color)}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Активен</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={watch('isActive')}
                  onCheckedChange={(checked) => setValue('isActive', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {watch('isActive') ? 'Активен' : 'Неактивен'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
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

