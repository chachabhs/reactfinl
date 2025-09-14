// src/store/adminAuthStore.ts
import { create } from 'zustand';
import { adminAuthService } from '../services/admin';
import { Admin } from '../types/admin';

interface AdminAuthState {
  admin: Admin | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  admin: null,
  token: localStorage.getItem('admin-token'),

  login: async (email, password) => {
    try {
      const response = await adminAuthService.login({ email, password });
      const { token } = response.data;
      const adminData = (response.data && (response.data.admin || response.data.user)) as Admin | undefined;

      localStorage.setItem('admin-token', token);
      set({ admin: adminData ?? null, token });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Échec de la connexion administrateur');
    }
  },

  logout: () => {
    localStorage.removeItem('admin-token');
    set({ admin: null, token: null });
  },
}));