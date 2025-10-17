import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Bug, AlertTriangle } from 'lucide-react';

// Компонент для тестирования ErrorBoundary
export const ErrorTest = () => {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Это тестовая ошибка для демонстрации ErrorBoundary!');
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bug className="h-5 w-5 text-orange-500" />
          Тест ErrorBoundary
        </CardTitle>
        <CardDescription>
          Этот компонент позволяет протестировать обработку ошибок
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Нажмите кнопку ниже, чтобы вызвать ошибку и увидеть ErrorBoundary в действии
          </AlertDescription>
        </Alert>
        
        <Button 
          onClick={() => setShouldThrow(true)}
          variant="destructive"
          className="w-full"
        >
          Вызвать ошибку
        </Button>
      </CardContent>
    </Card>
  );
};
