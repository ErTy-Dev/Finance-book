import { ErrorBoundary } from '@/shared/components/error-boundary';
import type { ErrorBoundaryProps } from '@/shared/components/error-boundary';

// HOC для оборачивания компонентов в ErrorBoundary
export function withErrorBoundary<P extends object>(Component: React.ComponentType<P>, errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>) {
	const WrappedComponent = (props: P) => (
		<ErrorBoundary {...errorBoundaryProps}>
			<Component {...props} />
		</ErrorBoundary>
	);

	WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

	return WrappedComponent;
}
