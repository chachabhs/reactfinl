// services/attendance.ts
import api from './api';

interface AttendanceParams {
  date?: string;
  shift?: string;
  planning_id?: number;
}

export const attendanceService = {
  getAll: (params?: AttendanceParams) => api.get('/pointages', { params }),
  getById: (id: number) => api.get(`/pointages/${id}`),
  checkIn: (data: { employe_id: number; planning_id: number; shift?: string }) =>
    api.post('/pointages/check-in', data),
  checkOut: (data: { employe_id: number; planning_id: number; shift: string }) =>
    api.post('/pointages/check-out', data),
  getStats: (params?: AttendanceParams) => api.get('/pointages-stats', { params }),
  getDashboard: () => api.get('/pointages-dashboard'),
  export: (params?: AttendanceParams) => api.get('/pointage/exporter', { params }),
  getEmployeePointages: (employe_id: number, params?: AttendanceParams) =>
    api.get(`/employes/${employe_id}/pointages`, { params }),
};
