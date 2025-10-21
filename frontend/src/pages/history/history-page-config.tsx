import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const historyPageConfig = createPageConfig(() => import('./history-page'), PATH_KEYS.HISTORY);
