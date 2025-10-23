import { AxiosError, isAxiosError } from 'axios';

// Типы для API ошибок
export interface ApiErrorResponse {
	success: false;
	error: string;
}

export type ApiError = AxiosError<ApiErrorResponse>;

// Хелпер для извлечения сообщения об ошибке
export const getErrorMessage = (error: unknown): string => {
	if (error instanceof Error) {
		return error.message;
	}
	return 'Произошла неизвестная ошибка';
};

// Хелпер для извлечения API ошибки
export const getApiErrorMessage = (error: unknown): string => {
	logApiError(error, 'ApiErrorMessage');
	if (isAxiosError(error)) {
		const apiError = error as ApiError;

		// Если есть response с данными об ошибке
		if (apiError.response?.data?.error) {
			return apiError.response.data.error;
		}

		// Если есть response, но нет данных об ошибке
		if (apiError.response) {
			return `Ошибка сервера (${apiError.response.status})`;
		}

		// Если нет response (сетевая ошибка)
		if (apiError.request) {
			return 'Ошибка сети. Проверьте подключение к интернету';
		}

		// Другие axios ошибки
		return apiError.message || 'Ошибка сервера';
	}
	return getErrorMessage(error);
};

// Дополнительная функция для логирования ошибок (для отладки)
export const logApiError = (error: unknown, context?: string): void => {
	if (isAxiosError(error)) {
		console.error(`API Error${context ? ` (${context})` : ''}:`, {
			status: error.response?.status,
			statusText: error.response?.statusText,
			data: error.response?.data,
			url: error.config?.url,
			method: error.config?.method,
		});
	} else {
		console.error(`Error${context ? ` (${context})` : ''}:`, error);
	}
};
