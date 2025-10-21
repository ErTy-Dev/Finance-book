import { AnalyticsDashboard } from '@/entities/analytics/ui/analytics-dashboard';

const AnalyticsPageComponent = () => {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Аналитика</h1>
					<p className="text-muted-foreground">Анализ ваших финансовых данных и трендов</p>
				</div>
			</div>
			<AnalyticsDashboard />
		</div>
	);
};

export default AnalyticsPageComponent;
