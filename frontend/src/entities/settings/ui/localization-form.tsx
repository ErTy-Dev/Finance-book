import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Globe } from 'lucide-react';
import { settingsApi } from '../api/settings-api';
import { settingsLogger } from '../lib/settings-logger';
import type { UserSettings, UpdateSettingsData } from '../model/settings-types';
import { getApiErrorMessage } from '@/shared/api/api-error';

interface LocalizationFormProps {
	settings: UserSettings;
}

const LANGUAGES = [
	{ value: 'ru', label: 'Русский' },
	{ value: 'en', label: 'English' },
	{ value: 'kk', label: 'Қазақша' },
	{ value: 'ky', label: 'Кыргызча' },
];

const THEMES = [
	{ value: 'light', label: 'Светлая' },
	{ value: 'dark', label: 'Темная' },
	{ value: 'system', label: 'Системная' },
];

export const LocalizationForm = ({ settings }: LocalizationFormProps) => {
	const [formData, setFormData] = useState<UpdateSettingsData>({
		language: settings.language,
		theme: settings.theme,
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

	const handleSelectChange = (field: keyof UpdateSettingsData) => (value: string) => {
		setFormData(prev => ({
			...prev,
			[field]: value,
		}));
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center">
					<Globe className="mr-2 h-5 w-5" />
					Локализация
				</CardTitle>
				<CardDescription>
					Настройки языка и темы
					<span className="ml-2 inline-flex items-center rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
						В разработке
					</span>
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="language">Язык</Label>
						<Select value={formData.language} onValueChange={handleSelectChange('language')}>
							<SelectTrigger>
								<SelectValue placeholder="Выберите язык" />
							</SelectTrigger>
							<SelectContent>
								{LANGUAGES.map(lang => (
									<SelectItem key={lang.value} value={lang.value}>
										{lang.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="theme">Тема</Label>
						<Select value={formData.theme} onValueChange={handleSelectChange('theme')}>
							<SelectTrigger>
								<SelectValue placeholder="Выберите тему" />
							</SelectTrigger>
							<SelectContent>
								{THEMES.map(theme => (
									<SelectItem key={theme.value} value={theme.value}>
										{theme.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<Button type="submit" disabled={updateSettingsMutation.isPending}>
						{updateSettingsMutation.isPending ? 'Сохранение...' : 'Сохранить'}
					</Button>
				</form>
				<div className="mt-4 rounded-md bg-blue-50 p-3">
					<div className="flex">
						<div className="ml-3">
							<p className="text-sm text-blue-700">
								<strong>Режим разработки:</strong> Настройки языка и темы можно изменять, но функциональность пока не реализована.
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};
