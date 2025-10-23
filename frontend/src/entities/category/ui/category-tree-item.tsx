import { memo, useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { ChevronRight, ChevronDown, Plus, Edit, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { formatDate } from '@/shared/lib/date-utils';
import {
	getCategoryIconComponent,
	getCategoryStats,
	getCategoryStatusInfo,
	getCategoryTypeColor,
	getCategoryTypeLabel,
} from '../lib/category-helpers.js';
import type { Category } from '../model/category-types.js';
import { categoryApi } from '../api/category-api.js';
import { CategoryTree } from './category-tree.js';
import { CategorySkeleton } from './category-skeleton.js';

const CategoryTreeItem = ({
	category,
	level,
	onAddCategory,
	onEditCategory,
	onDeleteCategory,
	selectedCategoryId,
	onSelectCategory,
}: {
	category?: Category;
	level: number;
	onAddCategory?: (parentId?: string) => void;
	onEditCategory?: (category: Category) => void;
	onDeleteCategory?: (categoryId: string) => void;
	selectedCategoryId?: string;
	onSelectCategory?: (categoryId: string) => void;
}) => {
	const { data: categoryData = category, isLoading } = categoryApi.getCategory(level > 0 ? category?.id || null : null);
	const hasChildren = categoryData?.children && categoryData?.children.length > 0;
	const [isExpanded, setIsExpanded] = useState(false);
	const handleToggle = () => {
		setIsExpanded(!isExpanded);
	};

	if (isLoading) return <CategorySkeleton level={level} />;
	if (!categoryData) return null;

	const statusInfo = getCategoryStatusInfo(categoryData.isActive);
	const stats = getCategoryStats(categoryData);
	return (
		<div>
			<div
				className={cn(
					'group flex items-center space-x-2 py-2 px-3 rounded-md cursor-pointer transition-colors hover:bg-gray-100',
					level > 0 && 'ml-6'
				)}
				style={{ paddingLeft: `${level * 24 + 12}px` }}
				onClick={() => {
					hasChildren && handleToggle();
				}}
			>
				{/* Кнопка раскрытия/сворачивания */}
				<Button
					variant="ghost"
					size="sm"
					className="h-6 w-6 p-0"
					onClick={e => {
						e.stopPropagation();
						handleToggle();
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
						const IconComponent = getCategoryIconComponent(categoryData, hasChildren || false, isExpanded);
						if (IconComponent) {
							return (
								<div style={{ color: categoryData.color }}>
									<IconComponent className="h-4 w-4" />
								</div>
							);
						}
						return <div className="h-4 w-4 rounded-full" style={{ backgroundColor: categoryData.color || '#6b7280' }} />;
					})()}
				</div>

				{/* Название категории */}
				<div className="flex-1 min-w-0">
					<div className="flex items-center space-x-2">
						<span className="font-medium truncate">{categoryData.name}</span>
						<div
							className="w-2 h-2 rounded-full flex-shrink-0"
							style={{ backgroundColor: categoryData.color || '#6b7280' }}
							title={`Цвет: ${categoryData.color || 'Не указан'}`}
						/>
						<Badge className={getCategoryTypeColor(categoryData.type)}>{getCategoryTypeLabel(categoryData.type)}</Badge>
						<div className="flex items-center space-x-1">
							{statusInfo.isActive ? (
								<CheckCircle className={`h-3 w-3 ${statusInfo.colorClass}`} />
							) : (
								<XCircle className={`h-3 w-3 ${statusInfo.colorClass}`} />
							)}
							<span className="text-xs text-muted-foreground">{statusInfo.label}</span>
						</div>
					</div>
					{categoryData.description && <p className="text-sm text-muted-foreground truncate">{categoryData.description}</p>}
					<div className="flex items-center space-x-4 mt-1">
						<div className="flex items-center space-x-1 text-xs text-muted-foreground">
							<Clock className="h-3 w-3" />
							<span>Обновлено: {formatDate(categoryData.updatedAt)}</span>
						</div>
						{stats.hasTransactions && <div className="text-xs text-muted-foreground">Транзакций: {stats.transactionCount}</div>}
					</div>
				</div>

				{/* Кнопки действий */}
				<div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
					{onAddCategory && (
						<Button
							variant="ghost"
							size="sm"
							className="h-6 w-6 p-0"
							onClick={e => {
								e.stopPropagation();
								onAddCategory(categoryData.id);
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
							onClick={e => {
								e.stopPropagation();
								onEditCategory(categoryData);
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
							onClick={e => {
								e.stopPropagation();
								onDeleteCategory(categoryData.id);
							}}
						>
							<Trash2 className="h-3 w-3" />
						</Button>
					)}
				</div>
			</div>
			{categoryData && hasChildren && isExpanded && (
				<CategoryTree
					categories={categoryData.children}
					onAddCategory={onAddCategory}
					onEditCategory={onEditCategory}
					onDeleteCategory={onDeleteCategory}
					selectedCategoryId={selectedCategoryId}
					onSelectCategory={onSelectCategory}
					level={level + 1}
				/>
			)}
		</div>
	);
};

export default memo(CategoryTreeItem);
