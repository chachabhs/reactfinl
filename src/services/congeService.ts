import api from "./api";
// api conges admin
import { Conge, DashboardStats, CongeFormData } from "../types/admin";

// Helper override via Vite
const getCongesOverride = (): string | null => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : undefined;
  return env && env.VITE_CONGES_ENDPOINT ? String(env.VITE_CONGES_ENDPOINT) : null;
};

export const congeService = {
  // Discover endpoint and normalize array/paginated responses
  getAll: async (): Promise<{ data: Conge[] }> => {
    const override = getCongesOverride();
    const candidates = [
      ...(override ? [override] : []),
      '/admin/admin/conges',
      '/admin/conges',
      '/conges',
    ];
    const cached = localStorage.getItem('conges-endpoint');
    if (cached) {
      try {
        const response = await api.get(cached);
        const payload = (response.data && response.data.data) ? response.data.data : response.data;
        return { data: (Array.isArray(payload) ? payload : (response.data?.data?.data || [])) as Conge[] };
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        localStorage.removeItem('conges-endpoint');
      }
    }
    for (const path of candidates) {
      try {
        const response = await api.get(path);
        const payload = (response.data && response.data.data) ? response.data.data : response.data;
        if (!Array.isArray(payload)) {
          const maybeArray = response.data?.data?.data;
          if (Array.isArray(maybeArray)) {
            localStorage.setItem('conges-endpoint', path);
            localStorage.setItem('conges-endpoint-last-used', path);
            return { data: maybeArray as Conge[] };
          }
        }
        localStorage.setItem('conges-endpoint', path);
        localStorage.setItem('conges-endpoint-last-used', path);
        return { data: payload as Conge[] };
      // eslint-disable-next-line no-empty
      } catch {}
    }
    // fallback
    const response = await api.get('/conges');
    const payload = (response.data && response.data.data) ? response.data.data : response.data;
    localStorage.setItem('conges-endpoint-last-used', '/conges');
    return { data: (Array.isArray(payload) ? payload : (response.data?.data?.data || [])) as Conge[] };
  },
  
  getById: (id: number) => api.get<Conge>(`/admin/conges/${id}`),

  create: (data: CongeFormData) => api.post<Conge>('/admin/conges', data),

  update: (id: number, data: Partial<CongeFormData>) =>
    api.put<Conge>(`/admin/conges/${id}`, data),

  delete: (id: number) => api.delete(`/admin/conges/${id}`),

  getDashboardStats: async () => {
    const bases = [
      ...(getCongesOverride() ? [getCongesOverride() as string] : []),
      '/admin/conges',
      '/conges',
    ];
    for (const base of bases) {
      try {
        const response = await api.get<DashboardStats>(`${base}/stats`);
        return response;
      // eslint-disable-next-line no-empty, @typescript-eslint/no-unused-vars
      } catch (error) {}
    }
    return api.get<DashboardStats>('/admin/conges/stats');
  },

  approve: (id: number) => api.patch(`/admin/conges/${id}/approve`),

  reject: (id: number) => api.patch(`/admin/conges/${id}/reject`),
};