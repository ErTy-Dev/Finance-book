import { Suspense, type ComponentType } from 'react';
import { PageLoading } from '@/shared/components/page-loading';

/**
 * HOC для автоматического добавления Suspense с PageLoading или кастомным skeleton
 * @param Component - компонент для оборачивания
 * @param skeletonComponent - кастомный skeleton компонент
 * @returns компонент, обернутый в Suspense
 */
export const withSuspense = <P extends object>(Component: ComponentType<P>, skeletonComponent?: ComponentType) => {
	const WrappedComponent = (props: P) => {
		const FallbackComponent = skeletonComponent || PageLoading;
		return (
			<Suspense fallback={<FallbackComponent />}>
				<Component {...props} />
			</Suspense>
		);
	};

	// Копируем displayName для лучшей отладки
	WrappedComponent.displayName = `withSuspense(${Component.displayName || Component.name})`;

	return WrappedComponent;
};
