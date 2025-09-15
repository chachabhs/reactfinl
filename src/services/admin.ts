// src/services/admin.ts
// api admin services
import api from './api';
import {
  Admin,
  User,
  Station,
  Service,
  Role,
  Poste,
  Employee,
  Pointage,
  Conge,
  TypeConge,
  DemandeMutation,
  DemandeRecrutement,
  Affictation,
  Remplacement,
  Planning,
  DashboardStats,
  CongeFormData,
} from '../types/admin';

// ✅ Auth Admin
export const adminAuthService = {
  register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
    api.post('/admin/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/admin/auth/login', data),

  me: () => api.get<Admin>('/admin/me'),

  logout: () => api.post('/admin/logout'),

  profile: (id: number) => api.get<Admin>(`/admin/profile/${id}`),

  updateProfile: (id: number, data: { name?: string; email?: string }) =>
    api.put(`/admin/profile/${id}`, data),

  changePassword: (
    id: number,
    data: { current_password: string; new_password: string; confirm_password: string }
  ) => api.put(`/admin/change-password/${id}`, data),
};

// ✅ Users Management
export const adminUserService = {
  getAll: () => api.get<User[]>('/admin/users/list-users'),
  getRoles: () => api.get<Role[]>('/admin/users/get-roles'),
  getStations: (id: number) => api.get<Station[]>(`/admin/users/get-stations/${id}`),
  create: (data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    station_id: number;
    role_id: number;
  }) => api.post('/admin/users', data),
  getById: (id: number) => api.get<User>(`/admin/users/${id}`),
  update: (id: number, data: Partial<User>) => api.put(`/admin/users/${id}`, data),
  changeUserPassword: (id: number, data: { password: string; password_confirmation: string }) =>
    api.put(`/admin/users/${id}/change-password`, data),
  delete: (id: number) => api.delete(`/admin/users/${id}`),
};

// ✅ Dashboard
export const dashboardService = {
  getStats: () => api.get<DashboardStats>('/admin/dashboard'),
};

// ✅ Stations Management
export const stationService = {
  getAll: () => api.get<Station[]>('/admin/stations'),
  create: (data: { name: string; address: string; city: string }) =>
    api.post('/admin/stations', data),
  getById: (id: number) => api.get<Station>(`/admin/stations/${id}`),
  update: (id: number, data: Partial<Station>) => api.put(`/admin/stations/${id}`, data),
  delete: (id: number) => api.delete(`/admin/stations/${id}`),
  getServices: (id: number) => api.get<Service[]>(`/admin/stations/${id}/services`),
  getDetails: (id: number) => api.get(`/admin/stations/${id}/details`),
  attachServices: (id: number, serviceIds: number[]) =>
    api.post(`/admin/stations/${id}/attach-services`, { services: serviceIds }),
  detachServices: (id: number, serviceIds: number[]) =>
    api.post(`/admin/stations/${id}/detach-services`, { services: serviceIds }),
  syncServices: (id: number, serviceIds: number[]) =>
    api.post(`/admin/stations/${id}/sync-services`, { services: serviceIds }),
  getDashboardStats: () => api.get('/admin/stations/dashboard/stats'),
};

// ✅ Services Management
export const serviceService = {
  getAll: () => api.get<Service[]>('/admin/services'),
  create: (data: { name: string; description?: string }) => api.post('/admin/services', data),
  getById: (id: number) => api.get<Service>(`/admin/services/${id}`),
  update: (id: number, data: Partial<Service>) => api.put(`/admin/services/${id}`, data),
  delete: (id: number) => api.delete(`/admin/services/${id}`),
  getStations: (id: number) => api.get<Station[]>(`/admin/services/${id}/stations`),
  attachStations: (id: number, stationIds: number[]) =>
    api.post(`/admin/services/${id}/attach-stations`, { stations: stationIds }),
  detachStations: (id: number, stationIds: number[]) =>
    api.post(`/admin/services/${id}/detach-stations`, { stations: stationIds }),
  syncStations: (id: number, stationIds: number[]) =>
    api.post(`/admin/services/${id}/sync-stations`, { stations: stationIds }),
  getDashboardStats: () => api.get('/admin/services/dashboard/stats'),
};

// ✅ Roles Management
export const roleService = {
  getAll: () => api.get<Role[]>('/admin/roles'),
  create: (data: { name: string; description?: string }) => api.post('/admin/roles', data),
  getById: (id: number) => api.get<Role>(`/admin/roles/${id}`),
  update: (id: number, data: Partial<Role>) => api.put(`/admin/roles/${id}`, data),
  delete: (id: number) => api.delete(`/admin/roles/${id}`),
  getDashboardStats: () => api.get('/admin/roles/dashboard/stats'),
};

// ✅ Postes Management
export const posteService = {
  getAll: () => api.get<Poste[]>('/admin/postes'),
  create: (data: { nom_poste: string; description: string; service_id: number; id_station?: number }) =>
    api.post('/admin/postes', data),
  getById: (id: number) => api.get<Poste>(`/admin/postes/${id}`),
  update: (id: number, data: Partial<Poste>) => api.put(`/admin/postes/${id}`, data),
  delete: (id: number) => api.delete(`/admin/postes/${id}`),
  getDashboardStats: () => api.get('/admin/postes/dashboard/stats'),
};

// ✅ Employees Management
export const employeeService = {
  getAll: () => api.get<Employee[]>('/admin/employes'),
  create: (data: {
    nom: string;
    prenom: string;
    etat_civil: string;
    telephone?: string;
    adresse?: string;
    date_naissance?: string;
    date_recrutement: string;
    statut?: string;
    photo?: string;
    station_id: number;
    poste_id: number;
  }) => api.post('/admin/employes', data),
  getById: (id: number) => api.get<Employee>(`/admin/employes/${id}`),
  update: (id: number, data: Partial<Employee>) => api.put(`/admin/employes/${id}`, data),
  delete: (id: number) => api.delete(`/admin/employes/${id}`),
  getDashboardStats: () => api.get('/admin/employes/dashboard/stats'),
};

// ✅ Pointages Management
export const pointageService = {
  getAll: () => api.get<Pointage[]>('/admin/pointages'),
  create: (data: {
    date: string;
    heure_arrivee: string;
    heure_depart?: string;
    etat: string;
    employe_id: number;
    planning_id: number;
  }) => api.post('/admin/pointages', data),
  getById: (id: number) => api.get<Pointage>(`/admin/pointages/${id}`),
  update: (id: number, data: Partial<{
    date: string;
    heure_arrivee: string;
    heure_depart?: string;
    etat: string;
    employe_id: number;
    planning_id: number;
  }>) => api.put(`/admin/pointages/${id}`, data),
  delete: (id: number) => api.delete(`/admin/pointages/${id}`),
  getDashboardStats: () => api.get('/admin/pointages/dashboard/stats'),
};

// ✅ Demandes de Mutation Management
export const demandeMutationService = {
  getAll: () => api.get<DemandeMutation[]>('/admin/mutations'),
  create: (data: {
    employe_id: number;
    station_actuelle_id: number;
    nouvelle_station_id: number;
    motif: string;
    statut?: string;
  }) => api.post('/admin/mutations', data),
  getById: (id: number) => api.get<DemandeMutation>(`/admin/mutations/${id}`),
  update: (id: number, data: Partial<DemandeMutation>) => api.put(`/admin/mutations/${id}`, data),
  delete: (id: number) => api.delete(`/admin/mutations/${id}`),
  getDashboardStats: () => api.get('/admin/mutations/dashboard/stats'),
};

// ✅ Demandes de Recrutement Management
export const demandeRecrutementService = {
  getAll: () => api.get<DemandeRecrutement[]>('/admin/demandes-recrutement'),
  create: (data: {
    poste_id: number;
    nombre_candidats: number;
    motif: string;
    statut?: string;
  }) => api.post('/admin/demandes-recrutement', data),
  getById: (id: number) => api.get<DemandeRecrutement>(`/admin/demandes-recrutement/${id}`),
  update: (id: number, data: Partial<DemandeRecrutement>) =>
    api.put(`/admin/demandes-recrutement/${id}`, data),
  changeStatut: (id: number, statut: string) =>
    api.put(`/admin/demandes-recrutement/${id}/statut`, { statut }),
  delete: (id: number) => api.delete(`/admin/demandes-recrutement/${id}`),
  getDashboardStats: () => api.get('/admin/demandes-recrutement/dashboard/stats'),
};

// ✅ Congés Management
export const congeService = {
  // Return array only (some pages expect raw array)
  getAll: async (): Promise<Conge[]> => {
    const res = await api.get('/admin/conges');
    const payload = res.data?.data ?? res.data;
    return Array.isArray(payload) ? payload as Conge[] : (payload?.data ?? []) as Conge[];
  },  // ✅ GET
  create: (data: CongeFormData) => api.post('/admin/conges', data),
  getById: (id: number) => api.get<Conge>(`/admin/conges/${id}`),
  update: (id: number, data: Partial<CongeFormData>) => api.put(`/admin/conges/${id}`, data),
  delete: (id: number) => api.delete(`/admin/conges/${id}`),
};

// ✅ Types de Congés Management
export const typeCongeService = {
  getAll: () => api.get<TypeConge[]>('/admin/types-conges'),
  create: (data: { nom: string; description?: string; jours_alloues: number }) =>
    api.post('/admin/types-conges', data),
  getById: (id: number) => api.get<TypeConge>(`/admin/types-conges/${id}`),
  update: (id: number, data: Partial<TypeConge>) => api.put(`/admin/types-conges/${id}`, data),
  delete: (id: number) => api.delete(`/admin/types-conges/${id}`),
  getDashboardStats: () => api.get('/admin/types-conges/dashboard/stats'),
};

// ✅ Affectations Management
export const affictationService = {
  getAll: () => api.get<Affictation[]>('/admin/affictations'),
  create: (data: {
    employe_id: number;
    poste_id: number;
    station_id: number;
    date_debut: string;
    date_fin?: string;
    statut: string;
  }) => api.post('/admin/affictations', data),
  getById: (id: number) => api.get<Affictation>(`/admin/affictations/${id}`),
  update: (id: number, data: Partial<Affictation>) => api.put(`/admin/affictations/${id}`, data),
  delete: (id: number) => api.delete(`/admin/affictations/${id}`),
  getDashboardStats: () => api.get('/admin/affictations/dashboard/stats'),
};

// ✅ Remplacements Management
export const remplacementService = {
  getAll: () => api.get<Remplacement[]>('/admin/remplacements'),
  create: (data: {
    employe_remplace_id: number;
    employe_remplacant_id: number;
    date_debut: string;
    date_fin: string;
    motif: string;
    statut: string;
  }) => api.post('/admin/remplacements', data),
  getById: (id: number) => api.get<Remplacement>(`/admin/remplacements/${id}`),
  update: (id: number, data: Partial<Remplacement>) => api.put(`/admin/remplacements/${id}`, data),
  changeStatut: (id: number, statut: string) =>
    api.patch(`/admin/remplacements/${id}/statut`, { statut }),
  delete: (id: number) => api.delete(`/admin/remplacements/${id}`),
  getDashboardStats: () => api.get('/admin/remplacements/dashboard/stats'),
};

// ✅ Planning Management
export const planningService = {
  getAll: () => api.get<Planning[]>('/admin/plannings'),
  create: (data: {
    employe_id: number;
    date_debut: string;
    date_fin: string;
    type_planning: string;
    details?: string;
  }) => api.post('/admin/plannings', data),
  getById: (id: number) => api.get<Planning>(`/admin/plannings/${id}`),
  update: (id: number, data: Partial<Planning>) => api.put(`/admin/plannings/${id}`, data),
  delete: (id: number) => api.delete(`/admin/plannings/${id}`),
  getDashboardStats: () => api.get('/admin/plannings/dashboard/stats'),
};

// ✅ Export all services
export default {
  adminAuthService,
  adminUserService,
  dashboardService,
  stationService,
  serviceService,
  roleService,
  posteService,
  employeeService,
  pointageService,
  demandeMutationService,
  demandeRecrutementService,
  congeService,
  typeCongeService,
  affictationService,
  remplacementService,
  planningService,
};
