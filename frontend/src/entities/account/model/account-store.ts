import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Account, CreateAccountData, UpdateAccountData } from './account-types';

interface AccountState {
  accounts: Account[];
}

interface AccountActions {
  create: (data: CreateAccountData) => Account;
  update: (data: UpdateAccountData) => void;
  remove: (id: string) => void;
  updateBalance: (id: string, balance: number) => void;
  toggleActive: (id: string) => void;
}

type AccountStore = AccountState & AccountActions;

export const useAccountStore = create<AccountStore>()(
  persist(
    (set, get) => ({
      accounts: [],
      create: (data) => {
        const now = new Date().toISOString();
        const account: Account = {
          id: crypto.randomUUID(),
          name: data.name,
          type: data.type,
          balance: data.balance ?? 0,
          currency: data.currency ?? 'RUB',
          description: data.description,
          color: data.color ?? '#3B82F6',
          icon: data.icon,
          isActive: data.isActive ?? true,
          createdAt: now,
          updatedAt: now,
        };
        set({ accounts: [account, ...get().accounts] });
        return account;
      },
      update: (data) => {
        set({
          accounts: get().accounts.map((account) =>
            account.id === data.id
              ? {
                  ...account,
                  ...data,
                  updatedAt: new Date().toISOString(),
                }
              : account
          ),
        });
      },
      remove: (id) => set({ accounts: get().accounts.filter((account) => account.id !== id) }),
      updateBalance: (id, balance) => {
        set({
          accounts: get().accounts.map((account) =>
            account.id === id
              ? { ...account, balance, updatedAt: new Date().toISOString() }
              : account
          ),
        });
      },
      toggleActive: (id) => {
        set({
          accounts: get().accounts.map((account) =>
            account.id === id
              ? { ...account, isActive: !account.isActive, updatedAt: new Date().toISOString() }
              : account
          ),
        });
      },
    }),
    { name: 'accounts-storage', partialize: (s) => ({ accounts: s.accounts }) }
  )
);

