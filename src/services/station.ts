import api from './api';
import { Station } from '../types/api';
import { AxiosResponse } from 'axios';

export const stationService = {
  getAll: (): Promise<AxiosResponse<Station[]>> => api.get('/stations'),
  getById: (id: number): Promise<AxiosResponse<Station>> => api.get(`/stations/${id}`),
  create: (data: Partial<Station>) => api.post('/stations', data),
  update: (id: number, data: Partial<Station>) => api.put(`/stations/${id}`, data),
  delete: (id: number) => api.delete(`/stations/${id}`),
};
