import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QueryFactory } from '@/shared/api/query-factory';
import { API_BASE_URL, apiFactory } from '@/shared/api/base';
import type { 
  Attachment, 
  AttachmentCategory,
  AttachmentApiResponse,
  AttachmentListApiResponse,
  AttachmentUploadResponse
} from '../model/attachment-types';

// API для работы с вложениями
export const attachmentApi = {
  // Получить вложения для транзакции
  getTransactionAttachments: (transactionId: string) => {
    const queryKey = ['attachments', 'transaction', transactionId];
    return QueryFactory.createQuery<AttachmentListApiResponse>(
      queryKey,
      `/attachments?transactionId=${transactionId}`
    );
  },

  // Получить все вложения пользователя
  getUserAttachments: (filters?: { category?: AttachmentCategory; dateFrom?: string; dateTo?: string }) => {
    const queryKey = ['attachments', 'user', ...Object.entries(filters || {}).flat()];
    return QueryFactory.createQuery<AttachmentListApiResponse>(
      queryKey,
      '/attachments',
      filters
    );
  },

  // Получить информацию о вложении по ID
  getAttachment: (id: string) => {
    const queryKey = ['attachments', 'detail', id];
    return QueryFactory.createQuery<AttachmentApiResponse>(
      queryKey,
      `/attachments/${id}/info`
    );
  },

  // Загрузить вложение
  uploadAttachment: () => {
    return () => {
      const queryClient = useQueryClient();
      
      return useMutation<Attachment, Error, FormData>({
        mutationFn: async (formData: FormData) => {
          const response = await apiFactory.getAxiosInstance().post<AttachmentUploadResponse>('/attachments/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          return response.data.data;
        },
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['attachments'] });
        },
      });
    };
  },

  // Обновить вложение
  updateAttachment: () => {
    return QueryFactory.createMutationWithInvalidation<Attachment, { id: string; category: AttachmentCategory }>(
      (variables) => `/attachments/${variables.id}`,
      'PUT',
      [['attachments']]
    );
  },

  // Удалить вложение
  deleteAttachment: () => {
    return QueryFactory.createMutationWithInvalidation<void, { id: string }>(
      (variables) => `/attachments/${variables.id}`,
      'DELETE',
      [['attachments']]
    );
  },

  // Скачать вложение
  downloadAttachment: (id: string) => {
    return QueryFactory.createQuery<Blob>(
      ['attachments', 'download', id],
      `/attachments/${id}/download`
    );
  },

  // Получить превью вложения
  getAttachmentPreview: (id: string) => {
    const queryKey = ['attachments', 'preview', id];
    return QueryFactory.createQuery<string>(
      queryKey,
      `/attachments/${id}/preview`
    );
  },

  // Получить URL для скачивания вложения
  getAttachmentDownloadUrl: (id: string) => {
    return `${import.meta.env.VITE_API_URL}/attachments/${id}/download`;
  },

  // Получить URL для просмотра вложения
  getAttachmentViewUrl: (id: string) => {
    return `${import.meta.env.VITE_API_URL}/attachments/${id}`;
  },

  // Скачать вложение через браузер
  downloadAttachmentInBrowser: async (attachment: Attachment) => {
    try {
      // Используем базовый API клиент для скачивания
      const response = await apiFactory.getAxiosInstance().get(
        `/attachments/${attachment.id}/download`,
        {
          responseType: 'blob', // Важно для скачивания файлов
        }
      );

      // Создаем blob из ответа
      const blob = new Blob([response.data]);
      
      // Создаем URL для blob и скачиваем
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = attachment.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Освобождаем память
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Ошибка при скачивании файла:', error);
      throw error;
    }
  },

  // Открыть вложение в новом окне
  viewAttachmentInNewTab: (attachment: Attachment) => {
    // Получаем токен для авторизации
    const token = apiFactory.getAuthToken();
    if (!token) {
      throw new Error('Токен авторизации не найден');
    }
    
    const viewUrl = `${API_BASE_URL}/attachments/${attachment.id}?token=${token}`;
    window.open(viewUrl, '_blank');
  },
};

