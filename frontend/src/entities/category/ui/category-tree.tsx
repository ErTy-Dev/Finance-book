import { memo } from 'react';
import type { Category } from '../model/category-types';
import CategoryTreeItem from './category-tree-item.js';

interface CategoryTreeProps {
	categories: Category[];
	onAddCategory?: (parentId?: string) => void;
	onEditCategory?: (category: Category) => void;
	onDeleteCategory?: (categoryId: string) => void;
	selectedCategoryId?: string;
	onSelectCategory?: (categoryId: string) => void;
	level?: number;
}

const CategoryTreeComponent = ({
	categories,
	onAddCategory,
	onEditCategory,
	onDeleteCategory,
	selectedCategoryId,
	onSelectCategory,
	level = 0,
}: CategoryTreeProps) => {
	return (
		<div className="space-y-1">
			{categories.map(category => {
				return (
					<div key={category.id}>
						<CategoryTreeItem
							category={category}
							level={level}
							onAddCategory={onAddCategory}
							onEditCategory={onEditCategory}
							onDeleteCategory={onDeleteCategory}
							selectedCategoryId={selectedCategoryId}
							onSelectCategory={onSelectCategory}
						/>
					</div>
				);
			})}
		</div>
	);
};

export const CategoryTree = memo(CategoryTreeComponent);
