import { QueryProvider } from './providers/query-provider';
import { RouterProvider } from './providers/router-provider';
import { AuthProvider } from './providers/auth-provider';
import { ErrorBoundaryProvider } from './providers/error-boundary-provider';
import { Toaster } from '@/shared/components/ui/sonner';
import './styles/index.css'


export function App() {
  return (
    <ErrorBoundaryProvider>
      <QueryProvider>
        <AuthProvider>
          <RouterProvider />
          <Toaster />
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundaryProvider>
  );
}
