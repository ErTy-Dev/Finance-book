import React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFactory } from '@/shared/api/base';
import Cookies from 'js-cookie';
import { toast } from 'sonner';

// Типы для авторизации
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Состояние store
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

// Действия store
interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  checkAuth: () => void;
  setUser: (user: User | null) => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // Начальное состояние
      isAuthenticated: false,
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Действия
      login: async (credentials: LoginCredentials) => {
        console.log('🔐 Starting login process...');
        set({ isLoading: true, error: null });
        
        try {
          console.log('📡 Sending login request...');
          const response = await apiFactory.post<AuthResponse>('/auth/login', credentials);
          console.log('✅ Login response received:', response);
          
          const { user, token } = response.data;
          console.log(response)
          // Устанавливаем токен в cookies
          console.log('🍪 Setting auth token in cookies...');
          Cookies.set('auth_token', token, { 
            expires: 7, // 7 дней
            secure: import.meta.env.PROD, // HTTPS в продакшене
            sameSite: 'lax'
          });
          
          console.log('💾 Updating auth state...');
          set({
            isAuthenticated: true,
            user,
            token,
            isLoading: false,
            error: null,
          });
          
          console.log('✅ Login process completed successfully');
          
          // Показываем уведомление об успешном входе
          toast.success('Вход выполнен успешно!', {
            description: `Добро пожаловать, ${user.name}!`
          });
        } catch (error) {
          console.error('❌ Login process failed:', error);
          const errorMessage = error instanceof Error ? error.message : 'Ошибка входа';
          set({
            isLoading: false,
            error: errorMessage,
          });
          
          // Показываем уведомление об ошибке
          toast.error('Ошибка входа', {
            description: errorMessage
          });
          
          throw error;
        }
      },

      register: async (userData: RegisterData) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await apiFactory.post<AuthResponse>('/auth/register', userData);
          const { user, token } = response.data;
          
          // Устанавливаем токен в cookies
          Cookies.set('auth_token', token, { 
            expires: 7, // 7 дней
            secure: import.meta.env.PROD, // HTTPS в продакшене
            sameSite: 'lax'
          });
          
          set({
            isAuthenticated: true,
            user,
            token,
            isLoading: false,
            error: null,
          });
          
          // Показываем уведомление об успешной регистрации
          toast.success('Регистрация выполнена успешно!', {
            description: `Добро пожаловать, ${user.name}!`
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Ошибка регистрации';
          set({
            isLoading: false,
            error: errorMessage,
          });
          
          // Показываем уведомление об ошибке
          toast.error('Ошибка регистрации', {
            description: errorMessage
          });
          
          throw error;
        }
      },

      logout: () => {
        // Удаляем токен из cookies
        Cookies.remove('auth_token');

        set({
          isAuthenticated: false,
          user: null,
          token: null,
          error: null,
        });
        
        // Показываем уведомление о выходе
        toast.info('Вы вышли из системы');
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      checkAuth: () => {
        // Проверяем токен из cookies
        const token = Cookies.get('auth_token');
        const isAuthenticated = !!token;
        set({ isAuthenticated, token: token || null });
      },

      setUser: (user: User | null) => {
        set({ user });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        // Синхронизируем состояние с cookies
        if (state) {
          state.checkAuth();
        }
      },
    }
  )
);

// Хук для автоматической проверки авторизации
export const useAuth = () => {
  const store = useAuthStore();
  
  // Проверяем авторизацию при каждом рендере
  React.useEffect(() => {
    store.checkAuth();
  }, [store]);

  return store;
};

