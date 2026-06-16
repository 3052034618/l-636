import { create } from 'zustand';

interface AppState {
  currentWarehouse: string;
  currentCategory: string;
  sidebarCollapsed: boolean;
  setCurrentWarehouse: (warehouse: string) => void;
  setCurrentCategory: (category: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const useStore = create<AppState>((set) => ({
  currentWarehouse: '',
  currentCategory: '',
  sidebarCollapsed: false,
  setCurrentWarehouse: (warehouse) => set({ currentWarehouse: warehouse }),
  setCurrentCategory: (category) => set({ currentCategory: category }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
}));

export default useStore;
