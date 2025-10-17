// Типы истории действий пользователя
export type HistoryActionType =
  | 'auth:login'
  | 'auth:logout'
  | 'auth:register'
  | 'transaction:create'
  | 'transaction:update'
  | 'transaction:delete'
  | 'category:create'
  | 'category:update'
  | 'category:delete'
  | 'attachment:upload'
  | 'attachment:remove'
  | 'export:pdf'
  | 'filter:apply'
  | 'error:boundary';

export interface HistoryEntry {
  id: string;
  type: HistoryActionType;
  title: string;
  details?: string;
  meta?: Record<string, unknown>;
  createdAt: string; // ISO
}

export interface HistoryFilters {
  types?: HistoryActionType[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}


