import api from './api';

export interface Service {
  id: number;
  name: string;
}

export const serviceService = {
  getAll: () => api.get<Service[]>('/services'),
  getById: (id: number) => api.get<Service>(`/services/${id}`),
  create: (data: { name: string }) => api.post<Service>('/services', data),
  update: (id: number, data: { name: string }) => api.put<Service>(`/services/${id}`, data),
  delete: (id: number) => api.delete(`/services/${id}`),
}; 