import { Button } from '@/shared/components/ui/button';
import { Download, BarChart3 } from 'lucide-react';
import { AnalyticsDashboard } from '@/entities/analytics/ui/analytics-dashboard';
import { withErrorBoundary } from '@/shared/components/error-boundary';

const AnalyticsPageComponent = () => {
  const handlePeriodChange = (period: string) => {
    console.log('Period changed:', period);
    // Здесь будет логика изменения периода
  };

  const handleCategoryFilter = (category: string) => {
    console.log('Category filter changed:', category);
    // Здесь будет логика фильтрации по категориям
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Аналитика</h1>
          <p className="text-muted-foreground">
            Анализ ваших финансовых данных и трендов
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Экспорт отчета
          </Button>
          <Button>
            <BarChart3 className="mr-2 h-4 w-4" />
            Создать отчет
          </Button>
        </div>
      </div>

      <AnalyticsDashboard 
        onPeriodChange={handlePeriodChange}
        onCategoryFilter={handleCategoryFilter}
      />
    </div>
  );
};

export const AnalyticsPage = withErrorBoundary(AnalyticsPageComponent);
