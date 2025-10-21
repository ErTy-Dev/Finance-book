import { settingsApi } from '@/entities/settings/api/settings-api';
import { ProfileForm } from '@/entities/settings/ui/profile-form';
import { NotificationsForm } from '@/entities/settings/ui/notifications-form';
import { LocalizationForm } from '@/entities/settings/ui/localization-form';
import { SecurityForm } from '@/entities/settings/ui/security-form';
import ErrorState from '@/shared/components/error-state';
import SettingsPageSkeleton from './settings-page-skeleton';

const SettingsPage = () => {
	const { data: settingsData, isLoading, error } = settingsApi.getSettings()();

	// Показываем ошибку при наличии
	if (error) {
		return <ErrorState error={(error as any)?.message || 'Произошла ошибка при загрузке настроек'} onRetry={() => window.location.reload()} />;
	}

	// Показываем загрузку
	if (isLoading || !settingsData) {
		return <SettingsPageSkeleton />;
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Настройки</h1>
					<p className="text-muted-foreground">Управление настройками вашего аккаунта</p>
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				<ProfileForm profile={settingsData.profile} />

				<NotificationsForm settings={settingsData.settings} />

				<LocalizationForm settings={settingsData.settings} />

				<SecurityForm />
			</div>
		</div>
	);
};

export default SettingsPage;
