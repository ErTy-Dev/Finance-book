import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { 
  Download, 
  Eye, 
  Edit, 
  Calendar, 
  CreditCard, 
  Tag, 
  FileText,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { Transaction } from '@/entities/transaction/model/transaction-types';
import type { Attachment } from '@/entities/attachment/model/attachment-types';
import { attachmentApi } from '@/entities/attachment/api/attachment-api';

interface TransactionViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
  onEdit?: (transaction: Transaction) => void;
  onAttachmentView?: (attachments: Attachment[], currentIndex: number) => void;
}

export const TransactionViewDialog = ({
  open,
  onOpenChange,
  transaction,
  onEdit,
  onAttachmentView
}: TransactionViewDialogProps) => {
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  if (!transaction) return null;

  const handleDownloadAttachment = async (attachment: Attachment) => {
    setIsDownloading(attachment.id);
    try {
      await attachmentApi.downloadAttachmentInBrowser(attachment);
    } finally {
      setIsDownloading(null);
    }
  };

  const handleViewAttachment = (attachment: Attachment) => {
    if (onAttachmentView && transaction.attachments) {
      const index = transaction.attachments.findIndex(att => att.id === attachment.id);
      onAttachmentView(transaction.attachments, index);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'income':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'expense':
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case 'transfer':
        return <ArrowLeftRight className="h-5 w-5 text-blue-600" />;
      default:
        return <DollarSign className="h-5 w-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'income':
        return 'Доход';
      case 'expense':
        return 'Расход';
      case 'transfer':
        return 'Перевод';
      default:
        return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'expense':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'transfer':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatAmount = (amount: number) => {
    const isNegative = amount < 0;
    const absAmount = Math.abs(amount);
    return {
      sign: isNegative ? '-' : '',
      amount: absAmount.toLocaleString('ru-RU', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      })
    };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('ru-RU'),
      time: date.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  const { sign, amount } = formatAmount(transaction.amount);
  const { date, time } = formatDate(transaction.date);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold">Детали операции</DialogTitle>
            <Badge className={cn("px-3 py-1", getTypeColor(transaction.type))}>
              <div className="flex items-center gap-2">
                {getTypeIcon(transaction.type)}
                {getTypeLabel(transaction.type)}
              </div>
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Основная информация */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Основная информация
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Сумма</label>
                  <div className="text-3xl font-bold">
                    <span className={cn(
                      transaction.type === 'income' ? 'text-green-600' : 
                      transaction.type === 'expense' ? 'text-red-600' : 'text-blue-600'
                    )}>
                      {sign}₽ {amount}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Описание</label>
                  <p className="text-lg font-medium">{transaction.description}</p>
                </div>
              </div>

              <hr className="border-border" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Дата
                  </label>
                  <div>
                    <p className="font-medium">{date}</p>
                    <p className="text-sm text-muted-foreground">{time}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Счет
                  </label>
                  <p className="font-medium">{transaction.account?.name || 'Не указан'}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Категория
                  </label>
                  <p className="font-medium">{transaction.category?.name || 'Не указана'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Теги */}
          {transaction.tags && transaction.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Теги
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {transaction.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Вложения */}
          {transaction.attachments && transaction.attachments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Вложения ({transaction.attachments.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {transaction.attachments.map((attachment) => (
                    <div 
                      key={attachment.id} 
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0">
                          {attachment.mimeType.startsWith('image/') ? (
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <FileText className="h-5 w-5 text-blue-600" />
                            </div>
                          ) : attachment.mimeType === 'application/pdf' ? (
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                              <FileText className="h-5 w-5 text-red-600" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <FileText className="h-5 w-5 text-gray-600" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{attachment.originalName}</p>
                          <p className="text-sm text-muted-foreground">
                            {(attachment.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewAttachment(attachment)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadAttachment(attachment)}
                          disabled={isDownloading === attachment.id}
                          className="h-8 w-8 p-0"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Техническая информация */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Техническая информация
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground font-mono">
                ID: {transaction.id}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Действия */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Закрыть
          </Button>
          {onEdit && (
            <Button onClick={() => onEdit(transaction)} className="gap-2">
              <Edit className="h-4 w-4" />
              Редактировать
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
