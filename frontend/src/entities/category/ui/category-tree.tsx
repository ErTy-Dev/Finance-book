import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { 
  ChevronRight, 
  ChevronDown, 
  Plus, 
  Edit, 
  Trash2,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import type { Category } from '../model/category-types';
import { cn } from '@/shared/lib/utils';
import { formatDate } from '@/shared/lib/date-utils';
import { 
  getCategoryIconComponent,
  getCategoryTypeColor, 
  getCategoryTypeLabel,
  getCategoryStatusInfo,
  getCategoryStats,
  isCategoryExpanded,
  hasCategoryChildren
} from '../lib/category-helpers.js';

interface CategoryTreeProps {
  categories: Category[];
  onAddCategory?: (parentId?: string) => void;
  onEditCategory?: (category: Category) => void;
  onDeleteCategory?: (categoryId: string) => void;
  onToggleCategory?: (categoryId: string) => void;
  expandedCategories?: Set<string>;
  selectedCategoryId?: string;
  onSelectCategory?: (categoryId: string) => void;
  level?: number;
}

export const CategoryTree = ({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onToggleCategory,
  expandedCategories = new Set(),
  selectedCategoryId,
  onSelectCategory,
  level = 0
}: CategoryTreeProps) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const handleToggle = (categoryId: string, hasChildren: boolean) => {
    if (hasChildren && onToggleCategory) {
      onToggleCategory(categoryId);
    }
  };

  const handleSelect = (categoryId: string) => {
    if (onSelectCategory) {
      onSelectCategory(categoryId);
    }
  };


  return (
    <div className="space-y-1">
      {categories.map((category) => {
        const hasChildren = hasCategoryChildren(category);
        const isExpanded = isCategoryExpanded(category.id, expandedCategories) ?? false;
        const isSelected = selectedCategoryId === category.id;
        const isHovered = hoveredCategory === category.id;
        const statusInfo = getCategoryStatusInfo(category.isActive);
        const stats = getCategoryStats(category);

        return (
          <div key={category.id}>
            <div
              className={cn(
                "group flex items-center space-x-2 py-2 px-3 rounded-md cursor-pointer transition-colors",
                isSelected && "bg-blue-100",
                isHovered && !isSelected && "bg-gray-100",
                level > 0 && "ml-6"
              )}
              style={{ paddingLeft: `${level * 24 + 12}px` }}
              onClick={() => handleSelect(category.id)}
              onMouseEnter={() => setHoveredCategory(category.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              {/* Кнопка раскрытия/сворачивания */}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle(category.id, hasChildren ?? false);
                }}
                disabled={!hasChildren}
              >
                {hasChildren ? (
                  isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )
                ) : (
                  <div className="h-4 w-4" />
                )}
              </Button>

              {/* Иконка категории */}
              <div className="flex-shrink-0">
                {(() => {
                  const IconComponent = getCategoryIconComponent(category, hasChildren, isExpanded);
                  if (IconComponent) {
                    return (
                      <div style={{ color: category.color }}>
                        <IconComponent className="h-4 w-4" />
                      </div>
                    );
                  }
                  return (
                    <div 
                      className="h-4 w-4 rounded-full" 
                      style={{ backgroundColor: category.color || '#6b7280' }}
                    />
                  );
                })()}
              </div>

              {/* Название категории */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="font-medium truncate">{category.name}</span>
                  <div 
                    className="w-2 h-2 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: category.color || '#6b7280' }}
                    title={`Цвет: ${category.color || 'Не указан'}`}
                  />
                  <Badge className={getCategoryTypeColor(category.type)}>
                    {getCategoryTypeLabel(category.type)}
                  </Badge>
                  <div className="flex items-center space-x-1">
                    {statusInfo.isActive ? (
                      <CheckCircle className={`h-3 w-3 ${statusInfo.colorClass}`} />
                    ) : (
                      <XCircle className={`h-3 w-3 ${statusInfo.colorClass}`} />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {statusInfo.label}
                    </span>
                  </div>
                </div>
                {category.description && (
                  <p className="text-sm text-muted-foreground truncate">
                    {category.description}
                  </p>
                )}
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Обновлено: {formatDate(category.updatedAt)}</span>
                  </div>
                  {stats.hasTransactions && (
                    <div className="text-xs text-muted-foreground">
                      Транзакций: {stats.transactionCount}
                    </div>
                  )}
                </div>
              </div>

              {/* Кнопки действий */}
              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
                {onAddCategory && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddCategory(category.id);
                    }}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                )}
                {onEditCategory && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditCategory(category);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                )}
                {onDeleteCategory && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCategory(category.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>

            {/* Дочерние категории */}
            {hasChildren && isExpanded && (
              <CategoryTree
                categories={category.children || []}
                onAddCategory={onAddCategory}
                onEditCategory={onEditCategory}
                onDeleteCategory={onDeleteCategory}
                onToggleCategory={onToggleCategory}
                expandedCategories={expandedCategories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={onSelectCategory}
                level={level + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

