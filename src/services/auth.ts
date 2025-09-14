// src/services/auth.ts
import api from './api';

export const authService = {
  // ✅ LOGIN
  login: (email: string, password: string) =>
    api.post('/user/auth/login', { email, password }),

  // ✅ ME
  getCurrentUser: () => api.get('/user/me'),

  // ✅ LOGOUT
  logout: () => api.post('/user/logout'),

  // ✅ Update profil
  updateProfile: (data: { name?: string; email?: string }) =>
    api.put('/user/profile', data),

  // ✅ Changer mot de passe
  changePassword: (data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) => api.put('/user/change-password', data),
};
