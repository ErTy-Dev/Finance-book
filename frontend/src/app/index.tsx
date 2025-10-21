import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { QueryProvider } from './providers/query-provider';
import { RouterProvider } from './providers/router-provider';
import { AuthProvider } from './providers/auth-provider';
import { ErrorBoundaryProvider } from './providers/error-boundary-provider';
import { Toaster } from '@/shared/components/ui/sonner';
import './styles/index.css';

// Локальный компонент загрузки для App
const AppLoading = () => (
	<div className="min-h-screen flex items-center justify-center bg-background">
		<div className="flex flex-col items-center space-y-4">
			<div className="relative">
				<Loader2 className="h-12 w-12 animate-spin text-primary" />
				<div className="absolute inset-0 rounded-full border-2 border-primary/20"></div>
			</div>
			<div className="text-center space-y-2">
				<h2 className="text-lg font-semibold text-foreground">Загрузка приложения</h2>
				<p className="text-sm text-muted-foreground">Пожалуйста, подождите...</p>
			</div>
			<div className="flex space-x-1">
				<div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
				<div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
				<div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
			</div>
		</div>
	</div>
);

export function App() {
	return (
		<Suspense fallback={<AppLoading />}>
			<ErrorBoundaryProvider>
				<QueryProvider>
					<AuthProvider>
						<Suspense fallback={<AppLoading />}>
							<RouterProvider />
						</Suspense>
						<Toaster />
					</AuthProvider>
				</QueryProvider>
			</ErrorBoundaryProvider>
		</Suspense>
	);
}
