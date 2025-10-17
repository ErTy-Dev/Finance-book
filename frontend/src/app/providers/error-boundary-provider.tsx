import { type ReactNode } from 'react';
import { ErrorBoundary } from '../../shared/components/error-boundary';
import { useHistoryStore } from '../../entities/history/model/history-store';

interface ErrorBoundaryProviderProps {
  children: ReactNode;
}

export const ErrorBoundaryProvider = ({ children }: ErrorBoundaryProviderProps) => {
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    // Логируем ошибку в историю
    useHistoryStore.getState().log({
      type: 'error:boundary',
      title: 'Ошибка приложения',
      details: error.message,
      meta: {
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
      },
    });

    // В продакшене можно отправить ошибку в сервис мониторинга
    if (import.meta.env.PROD) {
      // Здесь можно интегрировать с сервисами типа Sentry, LogRocket и т.д.
      console.error('Production error:', error, errorInfo);
    }
  };

  return (
    <ErrorBoundary onError={handleError}>
      {children}
    </ErrorBoundary>
  );
};
