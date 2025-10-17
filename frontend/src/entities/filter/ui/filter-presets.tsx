import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { 
  MoreHorizontal, 
  Star, 
  StarOff, 
  Trash2, 
  Edit,
  Filter,
} from 'lucide-react';
import type { FilterPreset, TransactionFilters } from '../model/filter-types';

interface FilterPresetsProps {
  presets: FilterPreset[];
  activePreset?: string;
  onPresetSelect: (preset: FilterPreset) => void;
  onPresetSave: (name: string, filters: TransactionFilters) => void;
  onPresetUpdate: (id: string, name: string, filters: TransactionFilters) => void;
  onPresetDelete: (id: string) => void;
  onPresetSetDefault: (id: string) => void;
  isLoading?: boolean;
}

export const FilterPresets = ({
  presets,
  activePreset,
  onPresetSelect,
  onPresetUpdate,
  onPresetDelete,
  onPresetSetDefault,
  isLoading = false
}: FilterPresetsProps) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleEditStart = (preset: FilterPreset) => {
    setIsEditing(preset.id);
    setEditName(preset.name);
  };

  const handleEditSave = (preset: FilterPreset) => {
    if (editName.trim()) {
      onPresetUpdate(preset.id, editName.trim(), preset.filters);
      setIsEditing(null);
      setEditName('');
    }
  };

  const handleEditCancel = () => {
    setIsEditing(null);
    setEditName('');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getFilterSummary = (filters: TransactionFilters) => {
    const parts = [];
    
    if (filters.type && filters.type !== 'all') {
      const typeLabels = {
        income: 'Доходы',
        expense: 'Расходы',
        transfer: 'Переводы'
      };
      parts.push(typeLabels[filters.type]);
    }
    
    if (filters.dateFrom || filters.dateTo) {
      parts.push('По дате');
    }
    
    if (filters.amountMin || filters.amountMax) {
      parts.push('По сумме');
    }
    
    if (filters.categoryIds && filters.categoryIds.length > 0) {
      parts.push(`${filters.categoryIds.length} категорий`);
    }
    
    if (filters.tags && filters.tags.length > 0) {
      parts.push(`${filters.tags.length} тегов`);
    }
    
    return parts.length > 0 ? parts.join(', ') : 'Без фильтров';
  };

  if (presets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Пресеты фильтров
          </CardTitle>
          <CardDescription>
            Сохраняйте часто используемые комбинации фильтров
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Filter className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground mt-4">Пресеты не найдены</p>
            <p className="text-sm text-muted-foreground mt-2">
              Создайте первый пресет для быстрого применения фильтров
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Filter className="mr-2 h-5 w-5" />
          Пресеты фильтров
        </CardTitle>
        <CardDescription>
          Сохраненные комбинации фильтров для быстрого доступа
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {presets.map((preset) => (
            <div
              key={preset.id}
              className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${
                activePreset === preset.id 
                  ? 'border-primary bg-primary/5' 
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                {preset.isDefault && (
                  <Star className="h-4 w-4 text-yellow-500" />
                )}
                <div className="flex-1 min-w-0">
                  {isEditing === preset.id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 px-2 py-1 border rounded text-sm"
                        autoFocus
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleEditSave(preset);
                          } else if (e.key === 'Escape') {
                            handleEditCancel();
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleEditSave(preset)}
                        disabled={!editName.trim()}
                      >
                        Сохранить
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleEditCancel}
                      >
                        Отмена
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{preset.name}</p>
                        {preset.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            По умолчанию
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {getFilterSummary(preset.filters)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Создан: {formatDate(preset.createdAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPresetSelect(preset)}
                  disabled={isLoading}
                >
                  Применить
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEditStart(preset)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Переименовать
                    </DropdownMenuItem>
                    {!preset.isDefault && (
                      <DropdownMenuItem onClick={() => onPresetSetDefault(preset.id)}>
                        <Star className="mr-2 h-4 w-4" />
                        Сделать по умолчанию
                      </DropdownMenuItem>
                    )}
                    {preset.isDefault && (
                      <DropdownMenuItem onClick={() => onPresetSetDefault(preset.id)}>
                        <StarOff className="mr-2 h-4 w-4" />
                        Убрать по умолчанию
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      onClick={() => onPresetDelete(preset.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Удалить
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

