import { createContext, type ReactNode } from 'react';
import { useAuthStore, type User } from '@/entities/auth/model/auth-store';
import { authLogger } from '@/entities/auth/lib/auth-logger';

interface AuthContextType {
	isAuthenticated: boolean;
	user: User | null;
	isLoading: boolean;
	login: (credentials: { email: string; password: string }) => Promise<void>;
	logout: () => void;
	register: (userData: { email: string; password: string; name: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
	children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
	const { isAuthenticated, user, isLoading, login, logout, register } = useAuthStore();

	const value: AuthContextType = {
		isAuthenticated,
		user,
		isLoading,
		login: async credentials => {
			await login(credentials);
			// Логируем вход в историю
			authLogger.login(credentials.email);
		},
		logout: async () => {
			await authLogger.logout();
			logout();
			// Логируем выход в историю
		},
		register: async userData => {
			await register(userData);
			// Логируем регистрацию в историю
			authLogger.register(userData.email);
		},
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Экспорт контекста для использования в других файлах
export { AuthContext };
