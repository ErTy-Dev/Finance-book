import { Skeleton } from '@/shared/components/ui/skeleton';

interface CategorySkeletonProps {
	level?: number;
}

export const CategorySkeleton = ({ level = 0 }: CategorySkeletonProps) => {
	return (
		<div className="space-y-1">
			{Array.from({ length: 3 }).map((_, index) => (
				<div key={index} className="flex items-center space-x-2 py-2 px-3" style={{ paddingLeft: `${level * 24 + 12}px` }}>
					{/* Кнопка раскрытия */}
					<div className="h-6 w-6 p-0">
						<Skeleton className="h-4 w-4" />
					</div>

					{/* Иконка */}
					<div className="flex-shrink-0">
						<Skeleton className="h-4 w-4 rounded-full" />
					</div>

					{/* Название и метаданные */}
					<div className="flex-1 min-w-0">
						<div className="flex items-center space-x-2">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-2 w-2 rounded-full" />
							<Skeleton className="h-5 w-16" />
							<Skeleton className="h-3 w-12" />
						</div>
						<div className="mt-1">
							<Skeleton className="h-3 w-32" />
						</div>
						<div className="flex items-center space-x-4 mt-1">
							<Skeleton className="h-3 w-20" />
							<Skeleton className="h-3 w-16" />
						</div>
					</div>

					{/* Кнопки действий */}
					<div className="flex items-center space-x-1">
						<Skeleton className="h-6 w-6" />
						<Skeleton className="h-6 w-6" />
						<Skeleton className="h-6 w-6" />
					</div>
				</div>
			))}
		</div>
	);
};
