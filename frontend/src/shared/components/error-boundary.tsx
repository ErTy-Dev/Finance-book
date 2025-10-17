import React, { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Вызываем callback для логирования ошибки
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Логируем ошибку в консоль для разработки
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Если передан кастомный fallback, используем его
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h1 className="mt-4 text-3xl font-bold text-gray-900">
                Что-то пошло не так
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Произошла непредвиденная ошибка. Мы уже работаем над её исправлением.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bug className="h-5 w-5 text-red-500" />
                  Детали ошибки
                </CardTitle>
                <CardDescription>
                  Эта информация поможет нам улучшить приложение
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Ошибка:</strong> {this.state.error?.message || 'Неизвестная ошибка'}
                  </AlertDescription>
                </Alert>

                {import.meta.env.DEV && this.state.errorInfo && (
                  <div className="mt-4">
                    <details className="bg-gray-100 p-4 rounded-lg">
                      <summary className="cursor-pointer font-medium text-sm text-gray-700 mb-2">
                        Техническая информация (только в режиме разработки)
                      </summary>
                      <pre className="text-xs text-gray-600 overflow-auto max-h-40">
                        {this.state.error?.stack}
                        {'\n\n'}
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  </div>
                )}

                <div className="flex flex-wrap flex-col sm:flex-row gap-3 pt-4">
                  <Button onClick={this.handleReset} className="flex-1">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Попробовать снова
                  </Button>
                  <Button onClick={this.handleReload} variant="outline" className="flex-1">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Перезагрузить страницу
                  </Button>
                  <Button onClick={this.handleGoHome} variant="outline" className="flex-1">
                    <Home className="mr-2 h-4 w-4" />
                    На главную
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Если проблема повторяется, обратитесь в службу поддержки
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// HOC для оборачивания компонентов в ErrorBoundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

// Хук для программного вызова ошибки (для тестирования)
export function useErrorHandler() {
  return (error: Error) => {
    throw error;
  };
}
