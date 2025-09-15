// src/store/adminAuthStore.ts
import { create } from 'zustand';
import { adminAuthService } from '../services/admin';
import { Admin } from '../types/admin';
import axios from 'axios';

interface AdminAuthState {
  admin: Admin | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchAdmin: () => Promise<void>;
}

export const useAdminAuthStore = create<AdminAuthState>((set, get) => ({
  admin: null,
  token: localStorage.getItem('admin-token'),

  login: async (email, password) => {
    try {
      const response = await adminAuthService.login({ email, password });
      const { token } = response.data;
      const adminData = (response.data && (response.data.admin || response.data.user)) as Admin | undefined;

      localStorage.setItem('admin-token', token);
      set({ admin: adminData ?? null, token });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || 'Échec de la connexion administrateur';
        throw new Error(message);
      } else {
        throw new Error('Échec de la connexion administrateur');
      }
    }
  },

  logout: () => {
    localStorage.removeItem('admin-token');
    set({ admin: null, token: null });
  },
  fetchAdmin: async () => {
    const token = get().token;
    if (!token) return;

    try {
      const response = await axios.get("http://127.0.0.1:8000/api/admin/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ admin: response.data });
    } catch (error) {
      console.error("Impossible de récupérer l'admin", error);
      set({ admin: null, token: null });
      localStorage.removeItem("admin-token");
    }
  }
}));