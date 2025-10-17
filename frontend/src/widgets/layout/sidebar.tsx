import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { 
  Home, 
  CreditCard, 
  FolderOpen, 
  Wallet, 
  BarChart3, 
  Settings,
  LogOut,
  TrendingUp,
  Bug
} from 'lucide-react';
import { useAuth } from '@/entities/auth/model/use-auth';
import { Button } from '@/shared/components/ui/button';
import { withErrorBoundary } from '@/shared/components/error-boundary';

const navigation = [
  { name: 'Главная', href: '/', icon: Home },
  { name: 'Операции', href: '/transactions', icon: CreditCard },
  { name: 'Категории', href: '/categories', icon: FolderOpen },
  { name: 'Счета', href: '/accounts', icon: Wallet },
  { name: 'Валюты', href: '/currency', icon: TrendingUp },
  { name: 'Аналитика', href: '/analytics', icon: BarChart3 },
  { name: 'История', href: '/history', icon: BarChart3 },
  { name: 'Настройки', href: '/settings', icon: Settings },
  { name: 'Тест ошибок', href: '/error-test', icon: Bug },
];

const SidebarComponent = () => {
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <div className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200">
        <div className="flex items-center flex-shrink-0 px-4">
          <h1 className="text-xl font-bold text-gray-900">FinanceBook</h1>
        </div>
        <div className="mt-5 flex-grow flex flex-col">
          <nav className="flex-1 px-2 pb-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-indigo-100 text-indigo-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <item.icon
                    className={cn(
                      'mr-3 flex-shrink-0 h-5 w-5',
                      isActive ? 'text-indigo-500' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <Button
              variant="ghost"
              onClick={logout}
              className="w-full justify-start text-gray-600 hover:text-gray-900"
            >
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
