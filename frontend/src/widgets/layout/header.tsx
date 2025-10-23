import { useState } from 'react';
import { useAuth } from '@/entities/auth/model/use-auth';
import { Button } from '@/shared/components/ui/button';
import { withErrorBoundary } from '@/shared/hoc/with-error-boundary';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/shared/components/ui/sheet';
import { NavigationMenu } from './navigation-menu';
import { Bell, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PATH_KEYS } from '@/shared/constants/path-keys';

const HeaderComponent = () => {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	return (
		<header className="bg-white shadow-sm border-b border-gray-200">
			<div className="flex items-center justify-between py-4 px-2">
				<div className="flex items-center">
					<Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
						<SheetTrigger asChild>
							<Button variant="ghost" size="sm" className="md:hidden">
								<Menu className="h-200" />
							</Button>
						</SheetTrigger>
						<SheetContent side="left" className="w-64">
							<div className="flex flex-col space-y-4">
								<h2 className="text-lg font-semibold p-4">Меню</h2>
								<NavigationMenu />
							</div>
						</SheetContent>
					</Sheet>
					<h2 className="text-lg font-semibold text-gray-900 ml-2">Управление финансами</h2>
				</div>

				<div className="flex items-center space-x-4 ">
					<Button variant="ghost" size="sm">
						<Bell className="h-5 w-5" />
					</Button>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="relative h-8 w-8 rounded-full">
								<Avatar className="h-8 w-8">
									<AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
								</Avatar>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent className="w-56" align="end" forceMount>
							<DropdownMenuLabel className="font-normal">
								<div className="flex flex-col space-y-1">
									<p className="text-sm font-medium leading-none">{user?.name}</p>
									<p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
								</div>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={() => navigate(PATH_KEYS.SETTINGS)}>Профиль</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={logout}>Выйти</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</header>
	);
};

export const Header = withErrorBoundary(HeaderComponent);
