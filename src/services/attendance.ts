import api from './api';
import { AttendanceRecord, ApiResponse, PaginatedResponse } from '../types/api';

// Helper override via Vite
const getPointagesOverride = (): string | null => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : undefined;
  return env && env.VITE_POINTAGES_ENDPOINT ? String(env.VITE_POINTAGES_ENDPOINT) : null;
};

export const attendanceService = {
  getAll: async (params?: { date?: string; employe_id?: number }) => {
    const override = getPointagesOverride();
    const bases = [
      ...(override ? [override] : []),
      '/admin/admin/pointages',
      '/admin/pointages',
      '/pointages',
    ];
    for (const base of bases) {
      try {
        const response = await api.get(`${base}`, { params });
        // normalize { data } paginated shape
        const data = response.data?.data ?? response.data;
        // If Laravel pagination: { data: { data: [] } }
        return data?.data ? data : { data } as PaginatedResponse<AttendanceRecord>;
      } catch {}
    }
    // final attempt
    const response = await api.get<PaginatedResponse<AttendanceRecord>>('/pointages', { params });
    return response.data;
  },

  checkIn: async (employeeId: number): Promise<ApiResponse<AttendanceRecord>> => {
    const response = await api.post<ApiResponse<AttendanceRecord>>('/pointages', { employe_id: employeeId });
    return response.data;
  },

  checkOut: async (employeeId: number): Promise<ApiResponse<AttendanceRecord>> => {
    const response = await api.post<ApiResponse<AttendanceRecord>>('/pointages', { employe_id: employeeId });
    return response.data;
  }
};
