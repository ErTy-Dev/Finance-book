import { LogOut } from 'lucide-react';
import { useAuth } from '@/entities/auth/model/use-auth';
import { Button } from '@/shared/components/ui/button';
import { withErrorBoundary } from '@/shared/hoc/with-error-boundary';
import { NavigationMenu } from '@/widgets/layout/navigation-menu';

const SidebarComponent = () => {
	const { logout } = useAuth();

	return (
		<div className="hidden md:flex md:w-64 md:flex-col">
			<div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200">
				<div className="flex items-center flex-shrink-0 px-4">
					<h1 className="text-xl font-bold text-gray-900">FinanceBook</h1>
				</div>
				<div className="mt-5 flex-grow flex flex-col">
					<nav className="flex-1 px-2 pb-4">
						<NavigationMenu />
					</nav>
					<div className="flex-shrink-0 flex border-t border-gray-200 p-4">
						<Button variant="ghost" onClick={logout} className="w-full justify-start text-gray-600 hover:text-gray-900">
							<LogOut className="mr-3 h-5 w-5" />
							Выйти
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export const Sidebar = withErrorBoundary(SidebarComponent);
