import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const analyticsPrintPageConfig = createPageConfig(() => import('./analytics-print-page'), PATH_KEYS.ANALYTICS_PRINT);
