import api from './api';

export const affictationService = {
  getAll: () => api.get('/affictations'),
  get: (id: number) => api.get(`/affictations/${id}`),
  create: (data: any) => api.post('/affictations', data),
  validate: (id: number) => api.put(`/affictations/${id}/valider`),
  updateStatus: (id: number, data: any) => api.put(`/affictations/${id}/statut`, data),
  delete: (id: number) => api.delete(`/affictations/${id}`),
  dashboard: () => api.get('/affictations/dashboard/stats'),
  exporter: (params?: any) => api.get('/affictations/exporter', { params }),
};