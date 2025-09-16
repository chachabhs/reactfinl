import api from './api';
import type { DashboardData } from '../types/api';

export async function fetchDashboard(): Promise<DashboardData> {
  const response = await api.get<{ dashboard: DashboardData }>('/dashboard');
  return response.data.dashboard;
}
