import { QueryFactory } from '@/shared/api/query-factory';
import type {
	SettingsData,
	UpdateProfileData,
	UpdateSettingsData,
	ChangePasswordData,
	UpdateProfileResponse,
	UpdateSettingsResponse,
	ChangePasswordResponse,
} from '../model/settings-types';

export const settingsApi = {
	// Получить настройки пользователя
	getSettings: () =>
		QueryFactory.createQuery<SettingsData>(['settings'], '/settings', undefined, {
			staleTime: 5 * 60 * 1000, // 5 минут
		}),

	// Обновить профиль
	updateProfile: () =>
		QueryFactory.createMutationWithInvalidation<UpdateProfileResponse, UpdateProfileData>('/settings/profile', 'PUT', [['settings']]),

	// Обновить настройки
	updateSettings: () =>
		QueryFactory.createMutationWithInvalidation<UpdateSettingsResponse, UpdateSettingsData>('/settings/settings', 'PUT', [['settings']]),

	// Изменить пароль
	changePassword: () => QueryFactory.createMutation<ChangePasswordResponse, ChangePasswordData>('/settings/password', 'PUT'),
};
