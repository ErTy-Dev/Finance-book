import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { PATH_KEYS } from '@/shared/constants/path-keys';
import { Home, CreditCard, Tag, Wallet, DollarSign, BarChart3, History, Settings } from 'lucide-react';

interface NavigationItem {
	label: string;
	path: string;
	icon: React.ComponentType<{ className?: string }>;
}

const navigationItems: NavigationItem[] = [
	{
		label: 'Главная',
		path: PATH_KEYS.DASHBOARD,
		icon: Home,
	},
	{
		label: 'Транзакции',
		path: PATH_KEYS.TRANSACTIONS,
		icon: CreditCard,
	},
	{
		label: 'Категории',
		path: PATH_KEYS.CATEGORIES,
		icon: Tag,
	},
	{
		label: 'Счета',
		path: PATH_KEYS.ACCOUNTS,
		icon: Wallet,
	},
	{
		label: 'Валюты',
		path: PATH_KEYS.CURRENCY,
		icon: DollarSign,
	},
	{
		label: 'Аналитика',
		path: PATH_KEYS.ANALYTICS,
		icon: BarChart3,
	},
	{
		label: 'История',
		path: PATH_KEYS.HISTORY,
		icon: History,
	},
	{
		label: 'Настройки',
		path: PATH_KEYS.SETTINGS,
		icon: Settings,
	},
];

interface NavigationMenuProps {
	className?: string;
}

export const NavigationMenu = ({ className }: NavigationMenuProps) => {
	const location = useLocation();

	return (
		<nav className={cn('flex flex-col space-y-1 px-2', className)}>
			{navigationItems.map(item => {
				const Icon = item.icon;
				const isActive = location.pathname === item.path;

				return (
					<Link
						key={item.path}
						to={item.path}
						className={cn(
							'flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
							isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
						)}
					>
						<Icon className="h-4 w-4" />
						<span>{item.label}</span>
					</Link>
				);
			})}
		</nav>
	);
};
