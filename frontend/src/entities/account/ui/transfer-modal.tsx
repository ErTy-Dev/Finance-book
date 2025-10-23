import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { ArrowRight } from 'lucide-react';
import { accountApi } from '../api/account-api';
import { toast } from 'sonner';
import { formatBalance } from '../lib/helpers';
import { accountLogger } from '../lib/account-logger';
import { getApiErrorMessage } from '@/shared/api/api-error';

interface TransferModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	accounts: Array<{
		id: string;
		name: string;
		balance: number;
		currency: string;
	}>;
}

export const TransferModal = ({ open, onOpenChange, accounts }: TransferModalProps) => {
	const [fromAccountId, setFromAccountId] = useState<string>('');
	const [toAccountId, setToAccountId] = useState<string>('');
	const [amount, setAmount] = useState<string>('');
	const [description, setDescription] = useState<string>('');

	const transferMutation = accountApi.transferBetweenAccounts()();

	const fromAccount = accounts.find(acc => acc.id === fromAccountId);
	const toAccount = accounts.find(acc => acc.id === toAccountId);

	// Check if currencies are different
	const isDifferentCurrencies = fromAccount && toAccount && fromAccount.currency !== toAccount.currency;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!fromAccountId || !toAccountId || !amount) {
			toast.error('Заполните все обязательные поля');
			return;
		}

		if (fromAccountId === toAccountId) {
			toast.error('Нельзя переводить на тот же счет');
			return;
		}

		if (parseFloat(amount) <= 0) {
			toast.error('Сумма должна быть больше 0');
			return;
		}

		if (fromAccount && parseFloat(amount) > fromAccount.balance) {
			toast.error('Недостаточно средств на счете');
			return;
		}

		try {
			const result = await transferMutation.mutateAsync({
				fromAccountId,
				toAccountId,
				amount: parseFloat(amount),
				description: description || undefined,
			});

			// Show success message with currency conversion info if applicable
			const successMessage = isDifferentCurrencies
				? `Перевод выполнен! ${formatBalance(parseFloat(amount), fromAccount?.currency || 'RUB')} → ${formatBalance(
						result.convertedAmount,
						toAccount?.currency || 'RUB'
				  )} (курс: ${result.exchangeRate.toFixed(4)})`
				: `Перевод выполнен! ${formatBalance(parseFloat(amount), fromAccount?.currency || 'RUB')} переведено с "${fromAccount?.name}" на "${
						toAccount?.name
				  }"`;

			toast.success('Перевод выполнен успешно!', {
				description: successMessage,
			});

			// Логируем в историю
			accountLogger.transferCompleted(fromAccount?.name || 'Неизвестный счет', toAccount?.name || 'Неизвестный счет', parseFloat(amount));

			// Очищаем форму
			setFromAccountId('');
			setToAccountId('');
			setAmount('');
			setDescription('');
			onOpenChange(false);
		} catch (error) {
			console.error('Ошибка перевода:', error);
			toast.error('Ошибка при выполнении перевода', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const handleCancel = () => {
		setFromAccountId('');
		setToAccountId('');
		setAmount('');
		setDescription('');
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<ArrowRight className="h-5 w-5" />
						Перевод между счетами
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					{/* Счет списания */}
					<div className="space-y-2">
						<Label htmlFor="fromAccount">Списать со счета</Label>
						<Select value={fromAccountId} onValueChange={setFromAccountId}>
							<SelectTrigger>
								<SelectValue placeholder="Выберите счет для списания" />
							</SelectTrigger>
							<SelectContent>
								{accounts.map(account => (
									<SelectItem key={account.id} value={account.id}>
										<div className="flex items-center justify-between w-full">
											<span>{account.name}</span>
											<span className="text-sm text-muted-foreground ml-2">
												{formatBalance(account.balance, account.currency)}
											</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{fromAccount && (
							<p className="text-xs text-muted-foreground">Доступно: {formatBalance(fromAccount.balance, fromAccount.currency)}</p>
						)}
					</div>

					{/* Счет зачисления */}
					<div className="space-y-2">
						<Label htmlFor="toAccount">Зачислить на счет</Label>
						<Select value={toAccountId} onValueChange={setToAccountId}>
							<SelectTrigger>
								<SelectValue placeholder="Выберите счет для зачисления" />
							</SelectTrigger>
							<SelectContent>
								{accounts.map(account => (
									<SelectItem key={account.id} value={account.id}>
										<div className="flex items-center justify-between w-full">
											<span>{account.name}</span>
											<span className="text-sm text-muted-foreground ml-2">
												{formatBalance(account.balance, account.currency)}
											</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					{/* Сумма */}
					<div className="space-y-2">
						<Label htmlFor="amount">Сумма</Label>
						<Input
							id="amount"
							type="number"
							step="0.01"
							min="0"
							placeholder="Введите сумму"
							value={amount}
							onChange={e => setAmount(e.target.value)}
							required
						/>
						{fromAccount && amount && parseFloat(amount) > fromAccount.balance && (
							<p className="text-xs text-red-600">Недостаточно средств на счете</p>
						)}
					</div>

					{/* Предупреждение о конвертации валют */}
					{isDifferentCurrencies && (
						<div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
							<div className="text-sm text-yellow-800">
								<strong>Внимание:</strong> Перевод между разными валютами ({fromAccount?.currency} → {toAccount?.currency}). Сумма
								будет автоматически конвертирована по текущему курсу.
							</div>
						</div>
					)}

					{/* Описание */}
					<div className="space-y-2">
						<Label htmlFor="description">Описание (необязательно)</Label>
						<Textarea
							id="description"
							placeholder="Описание перевода"
							value={description}
							onChange={e => setDescription(e.target.value)}
							rows={2}
						/>
					</div>

					{/* Кнопки */}
					<div className="flex gap-2 pt-4">
						<Button type="button" variant="outline" onClick={handleCancel} className="flex-1">
							Отмена
						</Button>
						<Button
							type="submit"
							disabled={
								!fromAccountId ||
								!toAccountId ||
								!amount ||
								fromAccountId === toAccountId ||
								parseFloat(amount) <= 0 ||
								(fromAccount && parseFloat(amount) > fromAccount.balance) ||
								transferMutation.isPending
							}
							className="flex-1"
						>
							{transferMutation.isPending ? 'Перевод...' : 'Перевести'}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};
