// src/services/employeeService.ts
import api from "./api"; 
import { Employee } from "../types/admin";

interface ApiResponse<T> {
  data: T;
}

// Helper pour récupérer un endpoint override depuis l'env (Vite)
const getEmployeesOverride = (): string | null => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore - import.meta.env est fourni par Vite au runtime
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : undefined;
  return env && env.VITE_EMPLOYEES_ENDPOINT ? String(env.VITE_EMPLOYEES_ENDPOINT) : null;
};

export const employeeService = {
  
 getAll: async () => {
    const override = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_EMPLOYEES_ENDPOINT
      ? String(import.meta.env.VITE_EMPLOYEES_ENDPOINT)
      : null;
    const candidates = [
      ...(override ? [override] : []),
      '/admin/employes',
      '/admin/admin/employes',
      '/employes',
      '/admin/employees',
      '/admin/admin/employees',
      '/employees',
    ];
    const cached = localStorage.getItem('employees-endpoint');
    if (cached) {
      try {
        const response = await api.get(cached);
        const payload = (response.data && response.data.data) ? response.data.data : response.data;
        return { data: (Array.isArray(payload) ? payload : (response.data?.data?.data || [])) as Employee[] };
      } catch {
        // cached endpoint failed; clear and re-discover below
        localStorage.removeItem('employees-endpoint');
      }
    }
    for (const path of candidates) {
      try {
        const response = await api.get(path);
        const payload = (response.data && response.data.data) ? response.data.data : response.data;
        if (!Array.isArray(payload)) {
          const maybeArray = response.data?.data?.data;
          if (Array.isArray(maybeArray)) {
            localStorage.setItem('employees-endpoint', path);
            localStorage.setItem('employees-endpoint-last-used', path);
            return { data: maybeArray as Employee[] };
          }
        }
        localStorage.setItem('employees-endpoint', path);
        localStorage.setItem('employees-endpoint-last-used', path);
        return { data: payload as Employee[] };
      } catch {
        // try next candidate
      }
    }
    // Last attempt throws original error
    const response = await api.get('/employes');
    const payload = (response.data && response.data.data) ? response.data.data : response.data;
    localStorage.setItem('employees-endpoint-last-used', '/employes');
    return { data: (Array.isArray(payload) ? payload : (response.data?.data?.data || [])) as Employee[] };
  },


 
  getById: async (id: number): Promise<ApiResponse<Employee>> => {
    const override = getEmployeesOverride();
    const base = localStorage.getItem('employees-endpoint') || (override ? override : '/admin/employes');
    const candidates = [
      `${base}/${id}`,
      `/employes/${id}`,
      `/admin/admin/employes/${id}`,
      `/admin/employees/${id}`,
      `/admin/admin/employees/${id}`,
      `/employees/${id}`,
    ];
    for (const path of candidates) {
      try {
        const response = await api.get<Employee>(path);
        return { data: response.data };
      } catch {
        // try next candidate
      }
    }
    const response = await api.get<Employee>(`/employes/${id}`);
    return { data: response.data };
  },

 
  create: async (employee: Omit<Employee, "id" | "created_at" | "updated_at">): Promise<ApiResponse<Employee>> => {
    const override = getEmployeesOverride();
    const base = localStorage.getItem('employees-endpoint') || (override ? override : '/admin/employes');
    const candidates = [
      base,
      '/employes',
      '/admin/admin/employes',
      '/admin/employees',
      '/admin/admin/employees',
      '/employees',
    ];
    for (const path of candidates) {
      try {
        const response = await api.post<Employee>(path, employee);
        return { data: response.data };
      } catch {
        // try next candidate
      }
    }
    const response = await api.post<Employee>('/employes', employee);
    return { data: response.data };
  },

 
  update: async (id: number, employee: Partial<Employee>): Promise<ApiResponse<Employee>> => {
    const override = getEmployeesOverride();
    const base = localStorage.getItem('employees-endpoint') || (override ? override : '/admin/employes');
    const candidates = [
      `${base}/${id}`,
      `/employes/${id}`,
      `/admin/admin/employes/${id}`,
      `/admin/employees/${id}`,
      `/admin/admin/employees/${id}`,
      `/employees/${id}`,
    ];
    for (const path of candidates) {
      try {
        const response = await api.put<Employee>(path, employee);
        return { data: response.data };
      } catch {
        // try next candidate
      }
    }
    const response = await api.put<Employee>(`/employes/${id}`, employee);
    return { data: response.data };
  },

  // 📌 Supprimer un employé
  delete: async (id: number): Promise<void> => {
    const override = getEmployeesOverride();
    const base = localStorage.getItem('employees-endpoint') || (override ? override : '/admin/employes');
    const candidates = [
      `${base}/${id}`,
      `/employes/${id}`,
      `/admin/admin/employes/${id}`,
      `/admin/employees/${id}`,
      `/admin/admin/employees/${id}`,
      `/employees/${id}`,
    ];
    for (const path of candidates) {
      try {
        await api.delete(path);
        return;
      } catch {
        // try next candidate
      }
    }
    await api.delete(`/employes/${id}`);
  },

  // 📊 Dashboard stats
  getStats: async (): Promise<ApiResponse<unknown>> => {
    const override = getEmployeesOverride();
    const bases = [
      ...(override ? [override] : []),
      '/admin/employes',
      '/admin/admin/employes',
      '/employes',
      '/admin/employees',
      '/admin/admin/employees',
      '/employees',
    ];
    for (const base of bases) {
      try {
        const response = await api.get(`${base}/dashboard/stats`);
        return { data: response.data };
      } catch {
        // try next candidate
      }
    }
    const response = await api.get('/employes/dashboard/stats');
    return { data: response.data };
  },
};
