import { 
  Home,
  Car,
  Utensils,
  Gamepad,
  Heart,
  Book,
  ShoppingBag,
  Plane,
  Wallet,
  CreditCard,
  Building,
  Briefcase,
  Coffee,
  Gift,
  Music,
  Camera,
  Smartphone,
  Laptop,
  Wifi,
  Zap,
  Star,
  Clock,
  Folder,
  FolderOpen
} from 'lucide-react';

/**
 * Утилиты для работы с иконками
 */

export const getIconComponent = (iconName: string) => {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    home: Home,
    car: Car,
    utensils: Utensils,
    gamepad: Gamepad,
    heart: Heart,
    book: Book,
    'shopping-bag': ShoppingBag,
    plane: Plane,
    wallet: Wallet,
    'credit-card': CreditCard,
    building: Building,
    briefcase: Briefcase,
    coffee: Coffee,
    gift: Gift,
    music: Music,
    camera: Camera,
    smartphone: Smartphone,
    laptop: Laptop,
    wifi: Wifi,
    zap: Zap,
    star: Star,
    clock: Clock,
  };
  
  return iconMap[iconName] || null;
};

export const getFolderIconComponent = (isExpanded: boolean) => {
  return isExpanded ? FolderOpen : Folder;
};
