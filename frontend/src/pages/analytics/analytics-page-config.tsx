import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const analyticsPageConfig = createPageConfig(() => import('./analytics-page'), PATH_KEYS.ANALYTICS);
