// services/recrutement.ts
import api from './api';

export const recrutementService = {
  getAll: () => api.get('/demandes-recrutement'),
  
  getById: (id: number) => api.get(`/demandes-recrutement/${id}`),
  
  updateStatus: (id: number, status: string) => 
    api.put(`/demandes-recrutement/${id}/update-statut`, { statut: status }),
  
  exporter: (filters: any) => 
    api.get('/demandes-recrutement/exporter', { params: filters }),
  
  dashboard: () => api.get('/demandes-recrutement-dashboard')
};