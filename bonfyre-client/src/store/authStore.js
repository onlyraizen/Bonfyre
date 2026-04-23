import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/authApi';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ─── State ───────────────────────────────
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // ─── Actions ─────────────────────────────

      register: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { token, user } = await authApi.register(credentials);
          localStorage.setItem('bonfyre_token', token);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return { success: true };
        } catch (err) {
          const message =
            err.response?.data?.message ||
            err.response?.data?.errors?.[Object.keys(err.response?.data?.errors || {})[0]]?.[0] ||
            'Registration failed. Please try again.';
          set({ isLoading: false, error: message });
          return { success: false, error: message };
        }
      },

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { token, user } = await authApi.login(credentials);
          localStorage.setItem('bonfyre_token', token);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return { success: true };
        } catch (err) {
          const message =
            err.response?.data?.message ||
            'Invalid credentials. Please try again.';
          set({ isLoading: false, error: message });
          return { success: false, error: message };
        }
      },

      logout: () => {
        localStorage.removeItem('bonfyre_token');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      loadUser: async () => {
        const token = localStorage.getItem('bonfyre_token');
        if (!token) {
          set({ isAuthenticated: false, isLoading: false });
          return;
        }

        set({ isLoading: true });
        try {
          const user = await authApi.me();
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err) {
          localStorage.removeItem('bonfyre_token');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      /**
       * Manually update the user object in the store.
       * Used when updating profile from EditProfileModal.
       */
      setUser: (updatedUser) => {
        set({ user: updatedUser });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'bonfyre-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;