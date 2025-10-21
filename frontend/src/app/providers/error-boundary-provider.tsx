import { type ReactNode } from 'react';
import { ErrorBoundary } from '../../shared/components/error-boundary';
import { logToHistory } from '@/entities/history/lib/history-utils';

interface ErrorBoundaryProviderProps {
	children: ReactNode;
}

export const ErrorBoundaryProvider = ({ children }: ErrorBoundaryProviderProps) => {
	const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
		logToHistory({
			type: 'error:occurred',
			title: 'Произошла ошибка',
			details: error.message,
			meta: {
				context: 'ErrorBoundary',
				stack: error.stack,
				timestamp: new Date().toISOString(),
			},
		});
		// В продакшене можно отправить ошибку в сервис мониторинга
		if (import.meta.env.PROD) {
			// Здесь можно интегрировать с сервисами типа Sentry, LogRocket и т.д.
			console.error('Production error:', error, errorInfo);
		}
	};

	return <ErrorBoundary onError={handleError}>{children}</ErrorBoundary>;
};
