import { historyApiService } from '../api/history-api';

// Utility function for logging to history
export const logToHistory = async (entry: { type: string; title: string; details?: string; meta?: Record<string, any> }) => {
	try {
		await historyApiService.createHistoryEntry(entry);
	} catch (error) {
		console.error('Failed to log to history:', error);
	}
};
