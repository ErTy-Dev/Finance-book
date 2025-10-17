// Типы для вложений
export interface Attachment {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  category: AttachmentCategory;
  url: string;
  downloadUrl: string;
  thumbnailUrl?: string;
  transactionId?: string;
  userId: string;
  createdAt: string;
  updatedAt?: string;
}

export type AttachmentCategory = 
  | 'receipt'      // Чек
  | 'invoice'      // Счет
  | 'contract'     // Договор
  | 'statement'    // Выписка
  | 'other';       // Другое

export interface CreateAttachmentData {
  file: File;
  transactionId?: string;
  category: AttachmentCategory;
}

export interface AttachmentUploadProgress {
  attachmentId: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

// API типы
export interface AttachmentApiResponse {
  success: boolean;
  data: Attachment;
  message?: string;
}

export interface AttachmentListApiResponse {
  success: boolean;
  data: Attachment[];
  message?: string;
}

export interface AttachmentUploadResponse {
  success: boolean;
  data: Attachment;
  message: string;
}

// Поддерживаемые типы файлов
export const SUPPORTED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

// Максимальный размер файла (10MB)
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Категории вложений
export const ATTACHMENT_CATEGORIES = [
  { value: 'receipt', label: 'Чек', icon: '🧾' },
  { value: 'invoice', label: 'Счет', icon: '📄' },
  { value: 'contract', label: 'Договор', icon: '📋' },
  { value: 'statement', label: 'Выписка', icon: '📊' },
  { value: 'other', label: 'Другое', icon: '📎' },
] as const;

