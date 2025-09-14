// src/services/api.ts
import axios from 'axios';

// Utilise les variables d'environnement Vite si disponibles
const baseURL = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL
  : 'http://localhost:8000/api';

const api = axios.create({
  baseURL,
});

// Ajoute automatiquement le bon token (user ou admin) à chaque requête si présent
api.interceptors.request.use((config) => {
  const userToken = localStorage.getItem('token');
  const adminToken = localStorage.getItem('admin-token');
  const token = adminToken || userToken;

  if (token) {
    if (!config.headers) config.headers = {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;