// src/services/employee.ts
import api from './api';
import { Employee } from '../types/api';

export const employeeService = {
  getAll: async (): Promise<Employee[]> => {
    const response = await api.get<{ success: boolean; data: { data: Employee[] } }>('/employes');
    return response.data.data.data || [];
  },

  getById: async (id: number): Promise<Employee> => {
    const response = await api.get<{ success: boolean; data: Employee }>(`/employes/${id}`);
    return response.data.data;
  },

  create: async (data: Partial<Employee>): Promise<Employee> => {
    const response = await api.post<{ success: boolean; data: Employee }>('/employes', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<Employee>): Promise<Employee> => {
    const response = await api.put<{ success: boolean; data: Employee }>(`/employes/${id}`, data);
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/employes/${id}`);
  },

  export: async (params?: { station_id?: number; poste_id?: number }): Promise<Blob> => {
    const response = await api.get('/employes/exporter', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
