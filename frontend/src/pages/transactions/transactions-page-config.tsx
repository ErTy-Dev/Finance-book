import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const transactionsPageConfig = createPageConfig(() => import('./transactions-page'), PATH_KEYS.TRANSACTIONS);
