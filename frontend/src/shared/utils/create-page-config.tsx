import { lazy } from 'react';
import { withErrorBoundary } from '@/shared/components/error-boundary';
import { withSuspense } from '@/shared/hoc/with-suspense';

/**
 * Универсальная функция для создания конфигурации страницы
 * @param importPath - путь к странице для lazy loading
 * @param path - путь роута
 * @param skeletonComponent - компонент skeleton для загрузки
 * @returns конфигурация страницы с ErrorBoundary и Suspense
 */
export const createPageConfig = (importPath: () => Promise<any>, path: string, skeletonComponent?: React.ComponentType) => {
	// Lazy loading страницы
	const PageComponent = lazy(importPath);

	// Оборачиваем в ErrorBoundary и Suspense с кастомным skeleton
	const WrappedPage = withErrorBoundary(withSuspense(PageComponent, skeletonComponent));

	// Возвращаем конфигурацию
	return {
		path,
		element: <WrappedPage />,
	};
};
