import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Badge } from '@/shared/components/ui/badge';
import { 
  Plus, 
  Wallet, 
  CreditCard, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  TrendingUp,
} from 'lucide-react';
import { AccountForm } from '@/entities/account/ui/account-form';
import { accountApi } from '@/entities/account/api/account-api';
import { withErrorBoundary } from '@/shared/components/error-boundary';
import { toast } from 'sonner';
import { getAccountIcon, getAccountTypeLabel, formatBalance } from '@/entities/account/lib/helpers';

const AccountsPageComponent = () => {
  const { data: accounts = [], isLoading, error } = accountApi.getAccounts();
  const createAccountMutation = accountApi.createAccount()();
  const updateAccountMutation = accountApi.updateAccount()();
  const deleteAccountMutation = accountApi.deleteAccount()();
  const toggleAccountMutation = accountApi.toggleAccountActive()();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showBalances, setShowBalances] = useState(true);

 

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const activeAccounts = accounts.filter(account => account.isActive);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Счета и кошельки</h1>
            <p className="text-muted-foreground">
              Загрузка счетов...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Счета и кошельки</h1>
            <p className="text-red-600">
              Ошибка загрузки счетов: {error.message}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Счета и кошельки</h1>
          <p className="text-muted-foreground">
            Управление вашими счетами и кошельками
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowBalances(!showBalances)}
          >
            {showBalances ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {showBalances ? 'Скрыть' : 'Показать'} балансы
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Добавить счет
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Создать счет</DialogTitle>
              </DialogHeader>
              <AccountForm
                onSubmit={async (data) => {
                  try {
                    await createAccountMutation.mutateAsync(data);
                    toast.success('Счет создан успешно!', {
                      description: `Счет "${data.name}" добавлен`,
                      duration: 3000,
                    });
                    setIsCreateOpen(false);
                  } catch (error) {
                    console.error('Ошибка при создании счета:', error);
                    toast.error('Ошибка создания счета', {
                      description: 'Попробуйте еще раз или обратитесь в поддержку',
                      duration: 5000,
                    });
                  }
                }}
                onCancel={() => setIsCreateOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Общая статистика */}
      <div className="mb-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-blue-900">Общий баланс</CardTitle>
              <div className="p-2 bg-blue-200 rounded-lg">
                <Wallet className="h-5 w-5 text-blue-700" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900 mb-1">
                {showBalances ? formatBalance(totalBalance, 'RUB') : '••••••'}
              </div>
              <p className="text-sm text-blue-700 font-medium">
                По всем счетам
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-green-900">Активных счетов</CardTitle>
              <div className="p-2 bg-green-200 rounded-lg">
                <CreditCard className="h-5 w-5 text-green-700" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900 mb-1">{activeAccounts.length}</div>
              <p className="text-sm text-green-700 font-medium">
                из {accounts.length} всего
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-purple-900">Средний баланс</CardTitle>
              <div className="p-2 bg-purple-200 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-700" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-900 mb-1">
                {showBalances && accounts.length > 0 
                  ? formatBalance(totalBalance / accounts.length, 'RUB')
                  : '••••••'
                }
              </div>
              <p className="text-sm text-purple-700 font-medium">
                На один счет
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Список счетов */}
      <div className="mt-8">
        {accounts.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Все счета</CardTitle>
            <CardDescription>
              Полный список ваших счетов и кошельков
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Wallet className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground mt-4">Счета не найдены</p>
              <p className="text-sm text-muted-foreground mt-2">
                Добавьте свой первый счет или кошелек
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => {
            const IconComponent = getAccountIcon(account.type);
            return (
              <Card key={account.id} className={!account.isActive ? 'opacity-60' : ''}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: account.color }}
                    />
                    <CardTitle className="text-sm font-medium">{account.name}</CardTitle>
                  </div>
                  <IconComponent className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {showBalances ? formatBalance(account.balance, account.currency) : '••••••'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {getAccountTypeLabel(account.type)}
                    {account.description && ` • ${account.description}`}
                  </p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <Badge variant={account.isActive ? 'default' : 'secondary'}>
                      {account.isActive ? 'Активен' : 'Неактивен'}
                    </Badge>
                    
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(account.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          try {
                            await toggleAccountMutation.mutateAsync({ id: account.id });
                            toast.success(
                              account.isActive ? 'Счет деактивирован' : 'Счет активирован',
                              {
                                description: `Счет "${account.name}" ${account.isActive ? 'скрыт' : 'показан'}`,
                                duration: 3000,
                              }
                            );
                          } catch (error) {
                            console.error('Ошибка при изменении статуса счета:', error);
                            toast.error('Ошибка изменения статуса счета', {
                              description: 'Попробуйте еще раз или обратитесь в поддержку',
                              duration: 5000,
                            });
                          }
                        }}
                      >
                        {account.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        onClick={async () => {
                          try {
                            await deleteAccountMutation.mutateAsync({ id: account.id });
                            toast.success('Счет удален', {
                              description: `Счет "${account.name}" удален`,
                              duration: 3000,
                            });
                          } catch (error) {
                            console.error('Ошибка при удалении счета:', error);
                            toast.error('Ошибка удаления счета', {
                              description: 'Попробуйте еще раз или обратитесь в поддержку',
                              duration: 5000,
                            });
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        )}
      </div>

      {/* Диалог редактирования */}
      <Dialog open={editingId !== null} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Редактировать счет</DialogTitle>
          </DialogHeader>
          {editingId && (
            <AccountForm
              initial={accounts.find(account => account.id === editingId)}
              onSubmit={async (data) => {
                try {
                  await updateAccountMutation.mutateAsync({ id: editingId, ...data });
                  toast.success('Счет обновлен', {
                    description: `Счет "${data.name}" изменен`,
                    duration: 3000,
                  });
                  setEditingId(null);
                } catch (error) {
                  console.error('Ошибка при обновлении счета:', error);
                  toast.error('Ошибка обновления счета', {
                    description: 'Попробуйте еще раз или обратитесь в поддержку',
                    duration: 5000,
                  });
                }
              }}
              onCancel={() => setEditingId(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const AccountsPage = withErrorBoundary(AccountsPageComponent);
