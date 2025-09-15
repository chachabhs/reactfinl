import { create } from "zustand";
import { authService } from "../services/auth";
import axios from "axios";
// ✅ Type User (adapte selon ton backend Laravel)
export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

// ✅ Interface du state du store
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  fetchUser: () => Promise<void>;

  // ✅ Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;

  getCurrentUser: () => Promise<void>;
  clearError: () => void;
}

// ✅ Store Zustand
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem("token"),
  isLoading: false,
  error: null,

  // 🔑 LOGIN
  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const response = await authService.login(email, password);

      // ton backend renvoie sûrement { token, user }
      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);

      set({ token, user, error: null });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      set({ error: error.response?.data?.message || "Erreur de connexion" });
    } finally {
      set({ isLoading: false });
    }
  },

  // 🚪 LOGOUT
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    set({ user: null, token: null });
  },

  // 👤 Récupérer l’utilisateur connecté
  getCurrentUser: async () => {
    try {
      set({ isLoading: true });
      const response = await authService.getCurrentUser();
      set({ user: response.data });
    } catch {
      set({ user: null });
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
  fetchUser: async () => {
    const token = get().token;
    if (!token) return;

    try {
      const response = await axios.get("http://127.0.0.1:8000/api/user", {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ user: response.data });
    } catch (error) {
      console.error("Impossible de récupérer l'user", error);
      set({ user: null, token: null });
      localStorage.removeItem("token");
    }
  }
}));
