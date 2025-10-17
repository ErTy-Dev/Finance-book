import { Wallet, CreditCard, Building, PiggyBank, TrendingUp, Bitcoin, Banknote } from 'lucide-react';
import { ACCOUNT_TYPES, CURRENCIES } from '../model/account-types';

export const getAccountIcon = (type: string) => {
  switch (type) {
    case 'cash': return Wallet;
    case 'card': return CreditCard;
    case 'bank': return Building;
    case 'savings': return PiggyBank;
    case 'investment': return TrendingUp;
    case 'crypto': return Bitcoin;
    default: return Banknote;
  }
};

export const getAccountTypeLabel = (type: string) => {
  return ACCOUNT_TYPES.find(t => t.value === type)?.label || type;
};

export const getCurrencySymbol = (currency: string) => {
  return CURRENCIES.find(c => c.code === currency)?.symbol || currency;
};

export const formatBalance = (balance: number, currency: string) => {
  const symbol = getCurrencySymbol(currency);
  return `${symbol} ${balance.toLocaleString('ru-RU', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
};