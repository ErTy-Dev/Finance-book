import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const loginPageConfig = createPageConfig(() => import('./login-page').then(module => ({ default: module.LoginPage })), PATH_KEYS.LOGIN);
