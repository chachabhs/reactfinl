// services/adminservices/posteService.ts
import api from "../api";
import { Poste, PosteFormData, ApiResponse, DashboardStats } from "../../types/admin";

export const posteService = {
  // 📌 Récupérer tous les postes
  getAll: async (): Promise<Poste[]> => {
    const response = await api.get<ApiResponse<Poste[]>>("/admin/postes");
    return response.data.data || [];
  },

  // 📌 Récupérer un poste par ID
  getById: async (id: number): Promise<Poste> => {
    const response = await api.get<ApiResponse<Poste>>(`/admin/postes/${id}`);
    return response.data.data!;
  },

  // 📌 Créer un nouveau poste
  create: async (data: PosteFormData): Promise<Poste> => {
    const response = await api.post<ApiResponse<Poste>>("/admin/postes", data);
    return response.data.data!;
  },

  // 📌 Mettre à jour un poste
  update: async (id: number, data: Partial<PosteFormData>): Promise<Poste> => {
    const response = await api.put<ApiResponse<Poste>>(`/admin/postes/${id}`, data);
    return response.data.data!;
  },

  // 📌 Supprimer un poste
  delete: async (id: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/admin/postes/${id}`);
  },

  // 📊 Récupérer les statistiques du dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>("/admin/postes/dashboard/stats");
    return response.data.data!;
  }
};

export default posteService;