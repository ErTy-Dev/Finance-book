import { createPageConfig } from '@/shared/utils/create-page-config';
import { PATH_KEYS } from '@/shared/constants/path-keys';
import SettingsPageSkeleton from './settings-page-skeleton';

// Конфигурация страницы
export const settingsPageConfig = createPageConfig(() => import('./settings-page'), PATH_KEYS.SETTINGS, SettingsPageSkeleton);
