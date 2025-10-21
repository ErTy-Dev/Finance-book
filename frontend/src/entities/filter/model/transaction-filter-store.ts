import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type TransactionFilters, type FilterPreset } from './filter-types';

interface TransactionFilterState {
  // Текущие фильтры
  filters: TransactionFilters;
  
  // Пресеты фильтров
  presets: FilterPreset[];
  
  // Активный пресет
  activePresetId: string | null;
  
  // Действия для фильтров
  setFilters: (filters: Partial<TransactionFilters>) => void;
  resetFilters: () => void;
  applyPreset: (presetId: string) => void;
  
  // Действия для пресетов
  savePreset: (name: string, description?: string) => void;
  updatePreset: (id: string, name: string, description?: string) => void;
  deletePreset: (id: string) => void;
  setDefaultPreset: (id: string) => void;
  
  // Внутренние действия
  _setFilters: (filters: TransactionFilters) => void;
  _addPreset: (preset: FilterPreset) => void;
  _updatePreset: (id: string, preset: Partial<FilterPreset>) => void;
  _removePreset: (id: string) => void;
  _setActivePreset: (id: string | null) => void;
}

const defaultFilters: TransactionFilters = {
  type: 'all',
  dateRange: 'month',
  amountRange: 'all',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
};

const defaultPresets: FilterPreset[] = [
  {
    id: 'default-expenses',
    name: 'Расходы за месяц',
    description: 'Все расходы за текущий месяц',
    filters: { 
      type: 'expense', 
      dateRange: 'month',
      sortBy: 'date',
      sortOrder: 'desc'
    },
    isDefault: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'default-income',
    name: 'Доходы за месяц',
    description: 'Все доходы за текущий месяц',
    filters: { 
      type: 'income', 
      dateRange: 'month',
      sortBy: 'date',
      sortOrder: 'desc'
    },
    isDefault: false,
    createdAt: new Date().toISOString(),
  },
];

export const useTransactionFilterStore = create<TransactionFilterState>()(
  persist(
    (set, get) => ({
      // Начальное состояние
      filters: defaultFilters,
      presets: defaultPresets,
      activePresetId: null,

      // Действия для фильтров
      setFilters: (newFilters) => {
        const currentFilters = get().filters;
        const updatedFilters = { ...currentFilters, ...newFilters };
        set({ 
          filters: updatedFilters,
          activePresetId: null // Сбрасываем активный пресет при ручном изменении
        });
      },

      resetFilters: () => {
        set({ 
          filters: defaultFilters,
          activePresetId: null
        });
      },

      applyPreset: (presetId) => {
        const preset = get().presets.find(p => p.id === presetId);
        if (preset) {
          set({ 
            filters: { ...defaultFilters, ...preset.filters, page: 1 }, // Сбрасываем страницу при применении пресета
            activePresetId: presetId
          });
        }
      },

      // Действия для пресетов
      savePreset: (name, description) => {
        const currentFilters = get().filters;
        const newPreset: FilterPreset = {
          id: `preset-${Date.now()}`,
          name,
          description: description || '',
          filters: { ...currentFilters },
          isDefault: false,
          createdAt: new Date().toISOString(),
        };
        get()._addPreset(newPreset);
      },

      updatePreset: (id, name, description) => {
        const currentFilters = get().filters;
        get()._updatePreset(id, {
          name,
          description,
          filters: { ...currentFilters }
        });
      },

      deletePreset: (id) => {
        get()._removePreset(id);
        // Если удаляем активный пресет, сбрасываем его
        if (get().activePresetId === id) {
          set({ activePresetId: null });
        }
      },

      setDefaultPreset: (id) => {
        const presets = get().presets;
        const updatedPresets = presets.map(preset => ({
          ...preset,
          isDefault: preset.id === id
        }));
        set({ presets: updatedPresets });
      },

      // Внутренние действия
      _setFilters: (filters) => {
        set({ filters });
      },

      _addPreset: (preset) => {
        set(state => ({
          presets: [...state.presets, preset]
        }));
      },

      _updatePreset: (id, updates) => {
        set(state => ({
          presets: state.presets.map(preset => 
            preset.id === id ? { ...preset, ...updates } : preset
          )
        }));
      },

      _removePreset: (id) => {
        set(state => ({
          presets: state.presets.filter(preset => preset.id !== id)
        }));
      },

      _setActivePreset: (id) => {
        set({ activePresetId: id });
      },
    }),
    {
      name: 'transaction-filter-store',
      partialize: (state) => ({
        filters: state.filters,
        presets: state.presets,
        activePresetId: state.activePresetId,
      }),
    }
  )
);
