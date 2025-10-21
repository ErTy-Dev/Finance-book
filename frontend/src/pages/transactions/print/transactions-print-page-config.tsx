import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';

// Конфигурация страницы
export const transactionsPrintPageConfig = createPageConfig(() => import('./transactions-print-page'), PATH_KEYS.TRANSACTIONS_PRINT);
