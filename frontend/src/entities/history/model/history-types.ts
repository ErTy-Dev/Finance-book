export interface HistoryEntry {
	id: string;
	type: string;
	title: string;
	details?: string;
	meta?: Record<string, any>;
	createdAt: string;
	userId: string;
}

export interface CreateHistoryEntryData {
	type: string;
	title: string;
	details?: string;
	meta?: Record<string, any>;
}

export interface HistoryFilters {
	type?: string;
	search?: string;
}
