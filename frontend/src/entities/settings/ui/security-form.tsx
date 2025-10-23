import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Shield } from 'lucide-react';
import { settingsApi } from '../api/settings-api';
import { settingsLogger } from '../lib/settings-logger';
import type { ChangePasswordData } from '../model/settings-types';
import { getApiErrorMessage } from '@/shared/api/api-error';

interface SecurityFormProps {}

export const SecurityForm = ({}: SecurityFormProps) => {
	const [formData, setFormData] = useState<ChangePasswordData>({
		currentPassword: '',
		newPassword: '',
	});

	const changePasswordMutation = settingsApi.changePassword()();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await changePasswordMutation.mutateAsync(formData);

			// Логируем в историю
			await settingsLogger.passwordChanged();

			toast.success('Пароль изменен', {
				description: 'Ваш пароль успешно изменен',
				duration: 3000,
			});
			// Очищаем форму после успешного сохранения
			setFormData({
				currentPassword: '',
				newPassword: '',
			});
		} catch (error) {
			console.error('Ошибка при изменении пароля:', error);
			toast.error('Ошибка изменения пароля', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const handleChange = (field: keyof ChangePasswordData) => (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData(prev => ({
			...prev,
			[field]: e.target.value,
		}));
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center">
					<Shield className="mr-2 h-5 w-5" />
					Безопасность
				</CardTitle>
				<CardDescription>Настройки безопасности аккаунта</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="currentPassword">Текущий пароль</Label>
						<Input
							id="currentPassword"
							type="password"
							value={formData.currentPassword}
							onChange={handleChange('currentPassword')}
							placeholder="Введите текущий пароль"
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="newPassword">Новый пароль</Label>
						<Input
							id="newPassword"
							type="password"
							value={formData.newPassword}
							onChange={handleChange('newPassword')}
							placeholder="Введите новый пароль"
							required
							minLength={6}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="confirmPassword">Подтвердите пароль</Label>
						<Input id="confirmPassword" type="password" placeholder="Подтвердите новый пароль" required minLength={6} />
					</div>
					<Button type="submit" disabled={changePasswordMutation.isPending}>
						{changePasswordMutation.isPending ? 'Изменение...' : 'Изменить пароль'}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
};
