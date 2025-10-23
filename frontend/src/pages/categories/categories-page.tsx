import { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Plus, FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import { CategoryTree } from '@/entities/category/ui/category-tree';
import { CategorySkeleton } from '@/entities/category/ui/category-skeleton';
import { CategoryForm } from '@/entities/category/ui/category-form';
import type { Category, CreateCategoryData } from '@/entities/category/model/category-types';
import { categoryApi } from '@/entities/category/api/category-api';
import { categoryLogger } from '@/entities/category/lib/category-logger';
import ErrorState from '@/shared/components/error-state';
import { getApiErrorMessage } from '@/shared/api/api-error';

const CategoriesPageComponent = () => {
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
	const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
	const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
	const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

	// Получаем данные с API в зависимости от активной вкладки (только верхние категории)
	const { data: categories, isLoading, error } = categoryApi.getCategories(activeTab, true);

	// Получаем все категории для выбора родительской (включая дочерние)
	const { data: allCategories, error: allCategoriesError } = categoryApi.getCategories(activeTab, false);

	// Мемоизируем проверку ошибок
	const hasError = useMemo(() => error || allCategoriesError, [error, allCategoriesError]);
	const errorMessage = useMemo(
		() => (error as any)?.message || (allCategoriesError as any)?.message || 'Произошла ошибка при загрузке категорий',
		[error, allCategoriesError]
	);

	// Мутации для создания, обновления и удаления категорий
	const createCategoryMutation = categoryApi.createCategory()();
	const updateCategoryMutation = categoryApi.updateCategory()();
	const deleteCategoryMutation = categoryApi.deleteCategory()();

	const [parentCategoryId, setParentCategoryId] = useState<string | undefined>();

	// Создаем стабильные ссылки на обработчики
	const handlers = useMemo(
		() => ({
			onAddCategory: (parentId?: string) => {
				setParentCategoryId(parentId);
				setIsAddDialogOpen(true);
			},
			onEditCategory: (category: Category) => {
				setSelectedCategory(category);
				setIsEditDialogOpen(true);
			},
			onDeleteCategory: (categoryId: string) => {
				setCategoryToDelete(categoryId);
			},
			onSelectCategory: (categoryId: string) => {
				setSelectedCategoryId(categoryId);
			},
		}),
		[]
	);

	const confirmDeleteCategory = useCallback(async () => {
		if (!categoryToDelete) return;

		try {
			await deleteCategoryMutation.mutateAsync({ id: categoryToDelete });
			toast.success('Категория удалена', {
				description: 'Категория и все связанные данные удалены',
				duration: 3000,
			});

			// Логируем в историю
			categoryLogger.deleted(categoryToDelete);
			setCategoryToDelete(null);
		} catch (error) {
			console.error('Ошибка при удалении категории:', error);
			toast.error('Ошибка при удалении категории', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	}, [categoryToDelete, deleteCategoryMutation]);

	const handleAddCategorySubmit = useCallback(
		async (data: CreateCategoryData) => {
			try {
				await createCategoryMutation.mutateAsync(data);
				toast.success('Категория создана', {
					description: `Категория "${data.name}" успешно добавлена`,
					duration: 3000,
				});

				// Логируем в историю
				categoryLogger.created(data.name, data.type);
				setIsAddDialogOpen(false);
			} catch (error) {
				console.error('Ошибка при создании категории:', error);
				toast.error('Ошибка при создании категории', {
					description: getApiErrorMessage(error),
					duration: 5000,
				});
			}
		},
		[createCategoryMutation]
	);

	const handleEditCategorySubmit = useCallback(
		async (data: CreateCategoryData) => {
			if (!selectedCategory) return;

			try {
				const updateData = {
					...data,
					id: selectedCategory.id,
				};
				await updateCategoryMutation.mutateAsync(updateData);
				toast.success('Категория обновлена', {
					description: `Категория "${data.name}" успешно изменена`,
					duration: 3000,
				});

				// Логируем в историю
				categoryLogger.updated(data.name);
				setIsEditDialogOpen(false);
				setSelectedCategory(null);
			} catch (error) {
				console.error('Ошибка при обновлении категории:', error);
				toast.error('Ошибка при обновлении категории', {
					description: getApiErrorMessage(error),
					duration: 5000,
				});
			}
		},
		[selectedCategory, updateCategoryMutation]
	);

	const handleTabChange = useCallback((value: string) => {
		setActiveTab(value as 'expense' | 'income');
		setSelectedCategoryId(null);
	}, []);

	// Мемоизируем обработчики отмены
	const handleAddDialogCancel = useCallback(() => {
		setIsAddDialogOpen(false);
		setParentCategoryId(undefined);
	}, []);

	const handleEditDialogCancel = useCallback(() => {
		setIsEditDialogOpen(false);
		setSelectedCategory(null);
	}, []);

	const handleDeleteDialogCancel = useCallback(() => {
		setCategoryToDelete(null);
	}, []);

	// Показываем ошибку при наличии
	if (hasError) {
		return <ErrorState error={errorMessage} onRetry={() => window.location.reload()} />;
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Категории</h1>
					<p className="text-muted-foreground">Управление категориями доходов и расходов</p>
				</div>
				<Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
					<DialogTrigger asChild>
						<Button>
							<Plus className="mr-2 h-4 w-4" />
							Добавить категорию
						</Button>
					</DialogTrigger>
					<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
						<DialogHeader>
							<DialogTitle>Создать категорию</DialogTitle>
						</DialogHeader>
						<CategoryForm
							onSubmit={handleAddCategorySubmit}
							onCancel={handleAddDialogCancel}
							parentCategories={allCategories || []}
							defaultType={activeTab}
							defaultParentId={parentCategoryId}
							isLoading={createCategoryMutation.isPending}
						/>
					</DialogContent>
				</Dialog>
			</div>

			<Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
				<TabsList>
					<TabsTrigger value="expense">Расходы</TabsTrigger>
					<TabsTrigger value="income">Доходы</TabsTrigger>
				</TabsList>

				<TabsContent value={activeTab} className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Категории {activeTab === 'expense' ? 'расходов' : 'доходов'}</CardTitle>
							<CardDescription>Организуйте свои {activeTab === 'expense' ? 'расходы' : 'доходы'} по категориям</CardDescription>
						</CardHeader>
						<CardContent>
							{isLoading ? (
								<CategorySkeleton />
							) : !categories || categories.length === 0 ? (
								<div className="flex flex-col items-center justify-center py-8 text-center">
									<FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
									<h3 className="text-lg font-semibold mb-2">Нет категорий {activeTab === 'expense' ? 'расходов' : 'доходов'}</h3>
									<p className="text-muted-foreground mb-4">
										Создайте первую категорию для организации ваших {activeTab === 'expense' ? 'расходов' : 'доходов'}
									</p>
									<Button onClick={() => setIsAddDialogOpen(true)}>
										<Plus className="mr-2 h-4 w-4" />
										Добавить категорию
									</Button>
								</div>
							) : (
								<CategoryTree
									categories={categories}
									onAddCategory={handlers.onAddCategory}
									onEditCategory={handlers.onEditCategory}
									onDeleteCategory={handlers.onDeleteCategory}
									selectedCategoryId={selectedCategoryId || undefined}
									onSelectCategory={handlers.onSelectCategory}
								/>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>

			{/* Диалог редактирования */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Редактировать категорию</DialogTitle>
					</DialogHeader>
					{selectedCategory && (
						<CategoryForm
							onSubmit={handleEditCategorySubmit}
							onCancel={handleEditDialogCancel}
							initialData={selectedCategory}
							parentCategories={allCategories || []}
							isLoading={updateCategoryMutation.isPending}
						/>
					)}
				</DialogContent>
			</Dialog>

			{/* Диалог подтверждения удаления */}
			<Dialog open={!!categoryToDelete} onOpenChange={handleDeleteDialogCancel}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Подтверждение удаления</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<p>Вы уверены, что хотите удалить эту категорию? Это действие нельзя отменить.</p>
						<div className="flex justify-end space-x-2">
							<Button variant="outline" onClick={handleDeleteDialogCancel} disabled={deleteCategoryMutation.isPending}>
								Отмена
							</Button>
							<Button variant="destructive" onClick={confirmDeleteCategory} disabled={deleteCategoryMutation.isPending}>
								{deleteCategoryMutation.isPending ? 'Удаление...' : 'Удалить'}
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default CategoriesPageComponent;
