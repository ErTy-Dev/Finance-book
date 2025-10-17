import { ErrorTest } from '@/shared/components/error-test';
import { ErrorBoundary } from '@/shared/components/error-boundary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Info, Shield } from 'lucide-react';

export const ErrorTestPage = () => {
  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Тестирование ErrorBoundary</h1>
        <p className="text-muted-foreground">
          Демонстрация обработки ошибок в приложении
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Тест без ErrorBoundary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-500" />
              Без ErrorBoundary
            </CardTitle>
            <CardDescription>
              Ошибка приведет к краху всего приложения
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Этот компонент не обернут в ErrorBoundary, поэтому ошибка сломает всю страницу
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <ErrorTest />
            </div>
          </CardContent>
        </Card>

        {/* Тест с ErrorBoundary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-500" />
              С ErrorBoundary
            </CardTitle>
            <CardDescription>
              Ошибка будет изолирована и обработана красиво
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Этот компонент обернут в ErrorBoundary, поэтому ошибка будет обработана изящно
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <ErrorBoundary>
                <ErrorTest />
              </ErrorBoundary>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Как работает ErrorBoundary</CardTitle>
          <CardDescription>
            ErrorBoundary перехватывает JavaScript ошибки в любом месте дерева дочерних компонентов
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">Что перехватывает:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Ошибки рендеринга</li>
                <li>• Ошибки в методах жизненного цикла</li>
                <li>• Ошибки в конструкторах</li>
                <li>• Ошибки в хуках</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Что НЕ перехватывает:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Ошибки в обработчиках событий</li>
                <li>• Асинхронный код (setTimeout, Promise)</li>
                <li>• Ошибки в самом ErrorBoundary</li>
                <li>• Ошибки в серверном рендеринге</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
