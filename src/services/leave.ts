// services/leave.ts
import api from './api';
import { Leave, ApiResponse, PaginatedResponse } from '../types/api';

export const leaveService = {
  getAll: async (): Promise<PaginatedResponse<Leave>> => {
    const response = await api.get<PaginatedResponse<Leave>>('/conges');
    return response.data;
  },

  getById: async (id_conge: number): Promise<ApiResponse<Leave>> => {
    const response = await api.get<ApiResponse<Leave>>(`/conges/${id_conge}`);
    return response.data;
  },

  create: async (data: Partial<Leave>): Promise<ApiResponse<Leave>> => {
    const response = await api.post<ApiResponse<Leave>>('/conges', data);
    return response.data;
  },

  update: async (id_conge: number, data: Partial<Leave>): Promise<ApiResponse<Leave>> => {
    const response = await api.put<ApiResponse<Leave>>(`/conges/${id_conge}`, data);
    return response.data;
  },

  delete: async (id_conge: number): Promise<void> => {
    await api.delete(`/conges/${id_conge}`);
  },

  approve: async (id: number): Promise<ApiResponse<Leave>> => {
    const response = await api.put<ApiResponse<Leave>>(`/conges/${id}/approve`);
    return response.data;
  },

  reject: async (id: number): Promise<ApiResponse<Leave>> => {
    const response = await api.put<ApiResponse<Leave>>(`/conges/${id}/reject`);
    return response.data;
  }
};
