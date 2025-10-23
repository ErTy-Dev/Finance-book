import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Switch } from '@/shared/components/ui/switch';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Bell } from 'lucide-react';
import { settingsApi } from '../api/settings-api';
import { settingsLogger } from '../lib/settings-logger';
import type { UserSettings, UpdateSettingsData } from '../model/settings-types';
import { getApiErrorMessage } from '@/shared/api/api-error';

interface NotificationsFormProps {
	settings: UserSettings;
}

export const NotificationsForm = ({ settings }: NotificationsFormProps) => {
	const [formData, setFormData] = useState<UpdateSettingsData>({
		emailNotifications: settings.emailNotifications,
		pushNotifications: settings.pushNotifications,
	});

	const updateSettingsMutation = settingsApi.updateSettings()();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await updateSettingsMutation.mutateAsync(formData);

			// Логируем в историю
			await settingsLogger.settingsUpdated(formData);

			toast.success('Настройки обновлены', {
				description: 'Ваши настройки успешно обновлены',
				duration: 3000,
			});
		} catch (error) {
			console.error('Ошибка при обновлении настроек:', error);
			toast.error('Ошибка обновления настроек', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const handleSwitchChange = (field: keyof UpdateSettingsData) => (checked: boolean) => {
		setFormData(prev => ({
			...prev,
			[field]: checked,
		}));
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center">
					<Bell className="mr-2 h-5 w-5" />
					Уведомления
				</CardTitle>
				<CardDescription>
					Настройки уведомлений
					<span className="ml-2 inline-flex items-center rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
						В разработке
					</span>
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="flex items-center justify-between">
						<div className="space-y-0.5">
							<Label htmlFor="email-notifications">Email уведомления</Label>
							<p className="text-sm text-muted-foreground">Получать уведомления на email</p>
						</div>
						<Switch
							id="email-notifications"
							checked={formData.emailNotifications}
							onCheckedChange={handleSwitchChange('emailNotifications')}
						/>
					</div>
					<div className="flex items-center justify-between">
						<div className="space-y-0.5">
							<Label htmlFor="push-notifications">Push уведомления</Label>
							<p className="text-sm text-muted-foreground">Получать push уведомления в браузере</p>
						</div>
						<Switch
							id="push-notifications"
							checked={formData.pushNotifications}
							onCheckedChange={handleSwitchChange('pushNotifications')}
						/>
					</div>
					<Button type="submit" disabled={updateSettingsMutation.isPending}>
						{updateSettingsMutation.isPending ? 'Сохранение...' : 'Сохранить'}
					</Button>
				</form>
				<div className="mt-4 rounded-md bg-blue-50 p-3">
					<div className="flex">
						<div className="ml-3">
							<p className="text-sm text-blue-700">
								<strong>Режим разработки:</strong> Настройки уведомлений можно изменять, но функциональность пока не реализована.
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};
