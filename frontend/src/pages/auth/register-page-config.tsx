import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const registerPageConfig = createPageConfig(
	() => import('./register-page').then(module => ({ default: module.RegisterPage })),
	PATH_KEYS.REGISTER
);
