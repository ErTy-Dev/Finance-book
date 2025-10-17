import { createContext, type ReactNode } from 'react';
import {  useAuthStore, type User } from '@/entities/auth/model/auth-store';
import { useHistoryStore } from '@/entities/history/model/history-store';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  register: (userData: { email: string; password: string; name: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const { isAuthenticated, user, login, logout, register } = useAuthStore();
  const history = useHistoryStore.getState();

  const value: AuthContextType = {
    isAuthenticated,
    user,
    login: async (credentials) => {
      await login(credentials);
      history.log({ type: 'auth:login', title: 'Вход выполнен', meta: { email: credentials.email } });
    },
    logout: () => {
      logout();
      history.log({ type: 'auth:logout', title: 'Выход из аккаунта' });
    },
    register: async (userData) => {
      await register(userData);
      history.log({ type: 'auth:register', title: 'Регистрация', meta: { email: userData.email } });
    },
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Экспорт контекста для использования в других файлах
export { AuthContext };
