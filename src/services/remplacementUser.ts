import api from './api';

export const remplacementService = {
  getAll: () => api.get('/remplacements'),
  get: (id: number) => api.get(`/remplacements/${id}`),
  create: (data: any) => api.post('/remplacements', data),
  update: (id: number, data: any) => api.put(`/remplacements/${id}`, data),
  delete: (id: number) => api.delete(`/remplacements/${id}`),
  dashboard: () => api.get('/remplacements-dashboard'),
  exporter: (params?: any) => api.get('/remplacements/exporter', { params }),
};