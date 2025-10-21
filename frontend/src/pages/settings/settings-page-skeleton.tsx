import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Settings, User, Bell, Shield, Globe } from 'lucide-react';

const SettingsPageSkeleton = () => {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<Skeleton className="h-8 w-48 mb-2" />
					<Skeleton className="h-4 w-64" />
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				{/* Profile Card */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<User className="mr-2 h-5 w-5" />
							Профиль
						</CardTitle>
						<CardDescription>Управление личной информацией</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Skeleton className="h-4 w-12" />
							<Skeleton className="h-10 w-full" />
						</div>
						<div className="space-y-2">
							<Skeleton className="h-4 w-12" />
							<Skeleton className="h-10 w-full" />
						</div>
						<Skeleton className="h-10 w-40" />
					</CardContent>
				</Card>

				{/* Notifications Card */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<Bell className="mr-2 h-5 w-5" />
							Уведомления
						</CardTitle>
						<CardDescription>Настройки уведомлений</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-3 w-48" />
							</div>
							<Skeleton className="h-6 w-11 rounded-full" />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-3 w-48" />
							</div>
							<Skeleton className="h-6 w-11 rounded-full" />
						</div>
						<Skeleton className="h-10 w-40" />
					</CardContent>
				</Card>

				{/* Localization Card */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<Globe className="mr-2 h-5 w-5" />
							Локализация
						</CardTitle>
						<CardDescription>Настройки языка и валюты</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Skeleton className="h-4 w-12" />
							<Skeleton className="h-10 w-full" />
						</div>
						<div className="space-y-2">
							<Skeleton className="h-4 w-12" />
							<Skeleton className="h-10 w-full" />
						</div>
						<Skeleton className="h-10 w-24" />
					</CardContent>
				</Card>

				{/* Security Card */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<Shield className="mr-2 h-5 w-5" />
							Безопасность
						</CardTitle>
						<CardDescription>Настройки безопасности аккаунта</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Skeleton className="h-4 w-32" />
							<Skeleton className="h-10 w-full" />
						</div>
						<div className="space-y-2">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-10 w-full" />
						</div>
						<div className="space-y-2">
							<Skeleton className="h-4 w-36" />
							<Skeleton className="h-10 w-full" />
						</div>
						<Skeleton className="h-10 w-40" />
					</CardContent>
				</Card>
			</div>

			{/* Additional Settings Card */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center">
						<Settings className="mr-2 h-5 w-5" />
						Дополнительные настройки
					</CardTitle>
					<CardDescription>Расширенные настройки приложения</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<Skeleton className="mx-auto h-12 w-12 rounded" />
						<Skeleton className="h-4 w-48 mx-auto mt-4" />
						<Skeleton className="h-3 w-64 mx-auto mt-2" />
					</div>
				</CardContent>
			</Card>
		</div>
	);
};

export default SettingsPageSkeleton;
