
import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { useAuthStore } from '@/entities/auth/model/auth-store';

// Базовый URL для API
export const API_BASE_URL = import.meta.env.VITE_API_URL

// Типы для API
export interface CustomResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

// Класс для работы с API
export class ApiFactory {
  private axiosInstance: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.axiosInstance = axios.create({
      baseURL,
      timeout: 10000,
      withCredentials: true, // Для работы с cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  // Настройка интерцепторов
  private setupInterceptors() {
    // Request interceptor - добавляет токен из useAuthStore
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor - обрабатывает ответы и ошибки
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        console.error('❌ Response Error:', error.response?.status, error.response?.data);
        console.error('❌ Request URL:', error.config?.url);
        console.error('❌ Request Method:', error.config?.method);
        
        // Если токен истек или недействителен
        if (error.response?.status === 401) {
          // Очищаем токен через logout
          useAuthStore.getState().logout();
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Получение токена из store
  getAuthToken(): string | null {
    return useAuthStore.getState().token;
  }

  // Проверка авторизации
  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }

  // GET запрос
  async get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<CustomResponse<T>> {
    const response = await this.axiosInstance.get<CustomResponse<T>>(url, config);
    return response.data;
  }

  // POST запрос
  async post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<CustomResponse<T>> {
    const response = await this.axiosInstance.post<CustomResponse<T>>(url, data, config);
    return response.data;
  }

  // PUT запрос
  async put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<CustomResponse<T>> {
    const response = await this.axiosInstance.put<CustomResponse<T>>(url, data, config);
    return response.data;
  }

  // DELETE запрос
  async delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<CustomResponse<T>> {
    const response = await this.axiosInstance.delete<CustomResponse<T>>(url, config);
    return response.data;
  }

  // PATCH запрос
  async patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<CustomResponse<T>> {
    const response = await this.axiosInstance.patch<CustomResponse<T>>(url, data, config);
    return response.data;
  }

  // Получение экземпляра axios для кастомных запросов
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

// Экспорт экземпляра фабрики
export const apiFactory = new ApiFactory();
