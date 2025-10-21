import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const accountsPageConfig = createPageConfig(() => import('./accounts-page'), PATH_KEYS.ACCOUNTS);
