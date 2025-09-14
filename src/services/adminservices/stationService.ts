// services/adminservices/stationService.ts
import api from "../api";
import { Station, StationFormData, ApiResponse } from "../../types/admin";
export const stationService = {
  getAll: (): Promise<ApiResponse<Station[]>> => api.get('/admin/stations'),
  getById: (id: string): Promise<ApiResponse<Station>> => api.get(`/admin/stations/${id}`),
  create: (data: StationFormData): Promise<ApiResponse<Station>> => api.post('/admin/stations', data),
  update: (id: string, data: StationFormData): Promise<ApiResponse<Station>> => api.put(`/admin/stations/${id}`, data),
  delete: (id: string): Promise<ApiResponse<void>> => api.delete(`/admin/stations/${id}`),
  getDetails: (id: string): Promise<ApiResponse<Station>> => api.get(`/admin/stations/${id}/details`),
  getDashboard: (): Promise<ApiResponse<unknown>> => api.get('/admin/stations/dashboard'),
};
