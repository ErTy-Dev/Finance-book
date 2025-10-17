import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { 
  Download, 
  File, 
  Image, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { Attachment } from '@/entities/attachment/model/attachment-types';
import { ATTACHMENT_CATEGORIES } from '@/entities/attachment/model/attachment-types';
import { apiFactory } from '@/shared/api/base';
import { API_BASE_URL } from '@/shared/api/base';

interface AttachmentViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attachments: Attachment[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onDownload?: (attachment: Attachment) => void;
}

export const AttachmentViewer = ({
  open,
  onOpenChange,
  attachments,
  currentIndex,
  onIndexChange,
  onDownload
}: AttachmentViewerProps) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentAttachment = attachments[currentIndex];
  const isImage = currentAttachment?.mimeType.startsWith('image/') || false;
  const isPdf = currentAttachment?.mimeType === 'application/pdf' || false;
  // Функция для загрузки изображения с авторизацией
  const loadImageWithAuth = useCallback(async (attachment: Attachment) => {
    setIsLoading(true);
    try {
      // Очищаем предыдущий URL
      if (imageUrl) {
        window.URL.revokeObjectURL(imageUrl);
        setImageUrl(null);
      }
      
      const response = await apiFactory.getAxiosInstance().get(
        `/attachments/${attachment.id}`,
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      console.log('Created blob URL:', url);
      setImageUrl(url);
    } catch (error) {
      console.error('Ошибка загрузки изображения:', error);
    } finally {
      setIsLoading(false);
    }
}, [currentAttachment?.id]);
  
  useEffect(() => {
    if (currentAttachment && isImage) {
     if (imageUrl) {
      window.URL.revokeObjectURL(imageUrl);
      setImageUrl(null);
     }
      loadImageWithAuth(currentAttachment);
    }
  }, [currentAttachment?.id]);

  if (!currentAttachment) return null;
  
  const categoryInfo = ATTACHMENT_CATEGORIES.find(c => c.value === currentAttachment.category);

  const handlePrevious = () => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1);
      setZoom(1);
      setRotation(0);
    }
  };

  const handleNext = () => {
    if (currentIndex < attachments.length - 1) {
      onIndexChange(currentIndex + 1);
      setZoom(1);
      setRotation(0);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(currentAttachment);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Image className="h-5 w-5" />;
    }
    if (mimeType === 'application/pdf') {
      return <FileText className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-10 pb-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getFileIcon(currentAttachment.mimeType)}
              <div>
                <DialogTitle className="text-lg font-semibold">
                  {currentAttachment.originalName}
                </DialogTitle>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span>{formatFileSize(currentAttachment.size)}</span>
                  <span>•</span>
                  <Badge variant="secondary" className="text-xs">
                    {categoryInfo?.icon} {categoryInfo?.label}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isImage && (
                <>
                  <Button variant="outline" size="sm" onClick={handleZoomOut}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground min-w-[3rem] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <Button variant="outline" size="sm" onClick={handleZoomIn}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleRotate}>
                    <RotateCw className="h-4 w-4" />
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 relative overflow-hidden">
          {/* Навигация */}
          {attachments.length > 1 && (
            <>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "absolute left-4 top-1/2 -translate-y-1/2 z-10",
                  currentIndex === 0 && "opacity-50 cursor-not-allowed"
                )}
                onClick={handlePrevious}
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "absolute right-4 top-1/2 -translate-y-1/2 z-10",
                  currentIndex === attachments.length - 1 && "opacity-50 cursor-not-allowed"
                )}
                onClick={handleNext}
                disabled={currentIndex === attachments.length - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Контент файла */}
          <div className="h-full flex items-center justify-center p-6 bg-gray-50">
            {isImage ? (
              <div className="max-w-full max-h-full overflow-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={currentAttachment.originalName}
                    className="max-w-full max-h-full object-contain transition-transform duration-200"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    }}
                  />
                ) : (
                  <div className="text-center">
                    <p className="text-gray-500">Ошибка загрузки изображения</p>
                    <p className="text-sm text-gray-400">imageUrl: {imageUrl}</p>
                    <p className="text-sm text-gray-400">isLoading: {isLoading.toString()}</p>
                  </div>
                )}
              </div>
            ) : isPdf ? (
              <div className="w-full h-full">
                <iframe
                  src={`${API_BASE_URL}/attachments/${currentAttachment.id}?token=${apiFactory.getAuthToken()}`}
                  className="w-full h-full border-0"
                  title={currentAttachment.originalName}
                />
              </div>
            ) : (
              <div className="text-center">
                <File className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-600 mb-2">
                  Предварительный просмотр недоступен
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Для файлов типа {currentAttachment.mimeType} предварительный просмотр не поддерживается
                </p>
                <Button onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Скачать файл
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Индикатор текущего файла */}
        {attachments.length > 1 && (
          <div className="p-4 border-t bg-white">
            <div className="flex items-center justify-center space-x-2">
              {attachments.map((_, index) => (
                <button
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    index === currentIndex ? "bg-blue-500" : "bg-gray-300"
                  )}
                  onClick={() => {
                    onIndexChange(index);
                    setZoom(1);
                    setRotation(0);
                  }}
                />
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              {currentIndex + 1} из {attachments.length}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
