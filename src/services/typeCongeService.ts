import api from "./api";
import { TypeConge } from "../types/admin";

export const typeCongeService = {
  getAll: () => api.get<TypeConge[]>('/admin/types-conges'),
  create: (data: { nom: string; description?: string; jours_alloues: number }) =>
    api.post('/admin/types-conges', data),
  getById: (id: number) => api.get<TypeConge>(`/admin/types-conges/${id}`),
  update: (id: number, data: Partial<TypeConge>) => api.put(`/admin/types-conges/${id}`, data),
  delete: (id: number) => api.delete(`/admin/types-conges/${id}`),
  getDashboardStats: () => api.get('/admin/types-conges/dashboard/stats'),
};