import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

const DashboardPageSkeleton = () => {
	return (
		<div className="space-y-8">
			{/* Header with gradient background */}
			<div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8">
				<div className="absolute inset-0 bg-black/10"></div>
				<div className="relative">
					<div className="flex items-center justify-between">
						<div>
							<Skeleton className="h-10 w-64 mb-2 bg-white/20" />
							<Skeleton className="h-6 w-80 bg-white/20" />
						</div>
						<Skeleton className="h-12 w-48 bg-white/20" />
					</div>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{Array.from({ length: 3 }).map((_, index) => (
					<Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 overflow-hidden">
						<div className="h-2 bg-gradient-to-r from-gray-200 to-gray-300"></div>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-8 w-8 rounded-lg" />
						</CardHeader>
						<CardContent className="pt-0">
							<Skeleton className="h-8 w-32 mb-2" />
							<Skeleton className="h-3 w-20" />
						</CardContent>
					</Card>
				))}
			</div>

			{/* Main Content */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
				{/* Recent Transactions */}
				<Card className="col-span-4 group hover:shadow-xl transition-all duration-300">
					<CardHeader className="pb-4">
						<div className="flex items-center justify-between">
							<div>
								<Skeleton className="h-6 w-40 mb-2" />
								<Skeleton className="h-4 w-56" />
							</div>
							<Skeleton className="h-8 w-32" />
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{Array.from({ length: 4 }).map((_, index) => (
								<div key={index} className="flex items-center justify-between p-3 rounded-lg">
									<div className="flex items-center space-x-3">
										<Skeleton className="w-2 h-2 rounded-full" />
										<div>
											<Skeleton className="h-4 w-32 mb-1" />
											<Skeleton className="h-3 w-20" />
										</div>
									</div>
									<Skeleton className="h-4 w-24" />
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				{/* Quick Actions */}
				<Card className="col-span-3 group hover:shadow-xl transition-all duration-300">
					<CardHeader className="pb-4">
						<Skeleton className="h-6 w-32 mb-2" />
						<Skeleton className="h-4 w-48" />
					</CardHeader>
					<CardContent className="space-y-3">
						{Array.from({ length: 3 }).map((_, index) => (
							<div key={index} className="flex items-center space-x-3 p-3 rounded-lg">
								<Skeleton className="w-8 h-8 rounded-lg" />
								<div className="flex-1">
									<Skeleton className="h-4 w-24 mb-1" />
									<Skeleton className="h-3 w-16" />
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export default DashboardPageSkeleton;
