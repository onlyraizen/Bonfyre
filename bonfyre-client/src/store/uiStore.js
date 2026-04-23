import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUiStore = create(
  persist(
    (set, get) => ({
      // ─── State ───────────────────────────────
      railCollapsed: false,

      // ─── Actions ─────────────────────────────
      toggleRail: () => set({ railCollapsed: !get().railCollapsed }),
      setRailCollapsed: (collapsed) => set({ railCollapsed: collapsed }),
    }),
    {
      name: 'bonfyre-ui',
    }
  )
);

export default useUiStore;