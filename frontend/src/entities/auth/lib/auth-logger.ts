import { logToHistory } from '@/entities/history/lib/history-utils';

// Методы логирования для аутентификации
export const authLogger = {
	// Вход в систему
	login: (email: string) =>
		logToHistory({
			type: 'auth:login',
			title: 'Вход выполнен',
			meta: { email },
		}),

	// Выход из системы
	logout: async () =>
		await logToHistory({
			type: 'auth:logout',
			title: 'Выход из аккаунта',
		}),

	// Регистрация
	register: (email: string) =>
		logToHistory({
			type: 'auth:register',
			title: 'Регистрация',
			meta: { email },
		}),
};
