import { useState, useRef } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { 
  Upload, 
  X, 
  File, 
  Image, 
  FileText, 
  Eye,
  Download
} from 'lucide-react';
import { cn } from '../../../shared/lib/utils';
import type { 
  Attachment, 
  CreateAttachmentData, 
  AttachmentCategory
} from '../model/attachment-types';
import { 
  SUPPORTED_FILE_TYPES, 
  MAX_FILE_SIZE,
  ATTACHMENT_CATEGORIES
} from '../model/attachment-types';

interface FileUploadProps {
  onUpload: (data: CreateAttachmentData) => void;
  onRemove?: (attachmentId: string) => void;
  onView?: (attachment: Attachment) => void;
  onDownload?: (attachment: Attachment) => void;
  attachments?: Attachment[];
  maxFiles?: number;
  transactionId?: string;
  disabled?: boolean;
}

export const FileUpload = ({
  onUpload,
  onRemove,
  onView,
  onDownload,
  attachments = [],
  maxFiles = 5,
  transactionId,
  disabled = false
}: FileUploadProps) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    if (attachments.length + files.length > maxFiles) {
      alert(`Максимальное количество файлов: ${maxFiles}`);
      return;
    }

    files.forEach(file => {
      if (!SUPPORTED_FILE_TYPES.includes(file.type)) {
        alert(`Неподдерживаемый тип файла: ${file.type}`);
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        alert(`Файл слишком большой. Максимальный размер: ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
        return;
      }

      // Сразу вызываем загрузку без симуляции
      onUpload({
        file,
        transactionId,
        category: 'receipt', // По умолчанию чек
      });
    });
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Image className="h-4 w-4" />;
    }
    if (mimeType === 'application/pdf') {
      return <FileText className="h-4 w-4" />;
    }
    return <File className="h-4 w-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryInfo = (category: AttachmentCategory) => {
    return ATTACHMENT_CATEGORIES.find(c => c.value === category);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Вложения</CardTitle>
        <CardDescription>
          Прикрепите чеки, счета и другие документы
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Область загрузки */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
            dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <div className="mt-4">
            <p className="text-lg font-medium">Перетащите файлы сюда</p>
            <p className="text-sm text-gray-500">
              или{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 hover:text-blue-500"
                disabled={disabled}
              >
                выберите файлы
              </button>
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Поддерживаемые форматы: JPG, PNG, PDF, DOC, DOCX (до 10MB)
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={SUPPORTED_FILE_TYPES.join(',')}
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />


        {/* Список вложений */}
        {attachments.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Прикрепленные файлы ({attachments.length}/{maxFiles})</h4>
            {attachments.map((attachment) => {
              const categoryInfo = getCategoryInfo(attachment.category);
              
              return (
                <div
                  key={attachment.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon(attachment.mimeType)}
                    <div>
                      <p className="font-medium text-sm">{attachment.originalName}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{formatFileSize(attachment.size)}</span>
                        <span>•</span>
                        <Badge variant="secondary" className="text-xs">
                          {categoryInfo?.icon} {categoryInfo?.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    {onView && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onView(attachment)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    {onDownload && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onDownload(attachment)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                    {onRemove && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemove(attachment.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Кнопка добавления файлов */}
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || attachments.length >= maxFiles}
          className="w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          Добавить файлы
        </Button>
      </CardContent>
    </Card>
  );
};

