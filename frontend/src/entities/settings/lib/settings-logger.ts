import { logToHistory } from '@/entities/history/lib/history-utils';

export const settingsLogger = {
	// Логирование обновления профиля
	profileUpdated: async (name: string, email: string) => {
		await logToHistory({
			type: 'profile_updated',
			title: `Профиль обновлен: ${name} (${email})`,
			details: `Имя: ${name}, Email: ${email}`,
		});
	},

	// Логирование обновления настроек
	settingsUpdated: async (settings: { emailNotifications?: boolean; pushNotifications?: boolean; language?: string; theme?: string }) => {
		const changes = Object.entries(settings)
			.filter(([_, value]) => value !== undefined)
			.map(([key, value]) => {
				const labels: Record<string, string> = {
					emailNotifications: 'Email уведомления',
					pushNotifications: 'Push уведомления',
					language: 'Язык',
					theme: 'Тема',
				};
				return `${labels[key]}: ${value}`;
			})
			.join(', ');

		await logToHistory({
			type: 'settings_updated',
			title: `Настройки обновлены: ${changes}`,
			details: JSON.stringify(settings),
		});
	},

	// Логирование смены пароля
	passwordChanged: async () => {
		await logToHistory({
			type: 'password_changed',
			title: 'Пароль изменен',
			details: `Время изменения: ${new Date().toLocaleString()}`,
		});
	},
};
