// services/demandeMutationService.ts
import api from './api';
import { DemandeMutation, MutationFormData } from '../types/admin';

export const demandeMutationService = {
  // 📌 Liste paginée des demandes de mutation
  getAll: (page: number = 1, perPage: number = 10) =>
    api.get<{
      success: boolean;
      data: {
        data: DemandeMutation[],
        current_page: number,
        last_page: number,
        per_page: number,
        total: number
      }
    }>(`/admin/mutations?page=${page}&per_page=${perPage}&with[]=employee&with[]=stationSource&with[]=stationDestination`),
  
  // 📌 Voir une mutation spécifique
  getById: (id: number) =>
    api.get<{ data: DemandeMutation }>(`/admin/mutations/${id}`),

  // 📌 Créer une nouvelle demande de mutation
  create: (data: MutationFormData) =>
    api.post<{ data: DemandeMutation }>('/admin/mutations', data),

  // 📌 Modifier une demande de mutation
  update: (id: number, data: MutationFormData) =>
    api.put<{ data: DemandeMutation }>(`/admin/mutations/${id}`, data),

  // 📌 Supprimer une demande de mutation
  delete: (id: number) =>
    api.delete(`/admin/mutations/${id}`),

  // 📌 Approuver une demande de mutation
  approve: (id: number) =>
    api.put<{
      success: boolean;
      message: string;
      data: DemandeMutation
    }>(`/admin/mutations/${id}/approve`),

  // 📌 Refuser une demande de mutation
  reject: (id: number) =>
    api.put<{
      success: boolean;
      message: string;
      data: DemandeMutation
    }>(`/admin/mutations/${id}/reject`),

  // 📊 Statistiques et dashboard
  getStats: () =>
    api.get<{
      data: {
        total: number;
        en_attente: number;
        approuvees: number;
        refusees: number;
        par_mois: Array<{ mois: string; total: number }>;
      }
    }>('/admin/mutations/dashboard/stats'),

  // 📌 Récupérer les demandes d'un employé spécifique
  getByEmployee: (employeeId: number) =>
    api.get<{ data: DemandeMutation[] }>(`/admin/mutations/employe/${employeeId}`),
};