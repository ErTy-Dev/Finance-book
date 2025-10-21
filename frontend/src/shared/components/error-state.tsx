import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

interface ErrorStateProps {
	error?: string;
	onRetry?: () => void;
	title?: string;
	description?: string;
}

const ErrorState = ({
	error,
	onRetry,
	title = 'Произошла ошибка',
	description = 'Что-то пошло не так. Попробуйте обновить страницу.',
}: ErrorStateProps) => {
	return (
		<div className="flex items-center justify-center min-h-[400px]">
			<Card className="w-full max-w-md">
				<CardHeader className="text-center">
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
						<AlertTriangle className="h-6 w-6 text-destructive" />
					</div>
					<CardTitle className="text-xl">{title}</CardTitle>
					<CardDescription>{error || description}</CardDescription>
				</CardHeader>
				<CardContent className="text-center">
					{onRetry && (
						<Button onClick={onRetry} variant="outline" className="w-full">
							<RefreshCw className="mr-2 h-4 w-4" />
							Попробовать снова
						</Button>
					)}
				</CardContent>
			</Card>
		</div>
	);
};

export default ErrorState;
