import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const categoriesPageConfig = createPageConfig(() => import('./categories-page'), PATH_KEYS.CATEGORIES);
