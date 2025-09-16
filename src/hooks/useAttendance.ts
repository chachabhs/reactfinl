// hooks/useAttendance.ts
import { useState } from 'react';
import { attendanceService } from '../services/attendance';

interface AttendanceParams {
  date?: string;
  shift?: string;
  planning_id?: number;
}

export const useAttendance = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkIn = async (employeId: number, planningId: number, shift?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.checkIn({ employe_id: employeId, planning_id: planningId, shift });
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors du check-in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkOut = async (employeId: number, planningId: number, shift: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.checkOut({ employe_id: employeId, planning_id: planningId, shift });
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors du check-out');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceList = async (params?: AttendanceParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.getAll(params);
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors de la récupération des pointages');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeAttendance = async (employeId: number, params?: AttendanceParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.getEmployeePointages(employeId, params);
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors de la récupération des pointages employé');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getStats = async (params?: AttendanceParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.getStats(params);
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.getDashboard();
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors de la récupération du dashboard');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const exportAttendance = async (params?: AttendanceParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceService.export(params);
      return response.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Erreur lors de l\'export');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    checkIn,
    checkOut,
    getAttendanceList,
    getEmployeeAttendance,
    getStats,
    getDashboard,
    exportAttendance,
    clearError: () => setError(null),
  };
};