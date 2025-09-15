import api from "./api";
import { Remplacement, RemplacementFormData, ApiResponse } from "../types/admin";

export const remplacementService = {
  // 📌 Récupérer tous les remplacements
  getAll: async (): Promise<Remplacement[]> => {
    const response = await api.get<ApiResponse<Remplacement[]>>("/admin/remplacements");
    return response.data.data || [];
  },

  // 📌 Récupérer un remplacement par ID
  getById: async (id: number): Promise<Remplacement> => {
    const response = await api.get<ApiResponse<Remplacement>>(`/admin/remplacements/${id}`);
    return response.data.data!;
  },

  // 📌 Créer un nouveau remplacement
  create: async (data: RemplacementFormData): Promise<Remplacement> => {
    const response = await api.post<ApiResponse<Remplacement>>("/admin/remplacements", data);
    return response.data.data!;
  },

  // 📌 Mettre à jour un remplacement
  update: async (id: number, data: Partial<RemplacementFormData>): Promise<Remplacement> => {
    const response = await api.put<ApiResponse<Remplacement>>(`/admin/remplacements/${id}`, data);
    return response.data.data!;
  },

  // 📌 Supprimer un remplacement
  delete: async (id: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/admin/remplacements/${id}`);
  },

  // 📌 Changer le statut d'un remplacement
  changeStatus: async (id: number, status: string): Promise<Remplacement> => {
    const response = await api.patch<ApiResponse<Remplacement>>(`/admin/remplacements/${id}/status`, { statut: status });
    return response.data.data!;
  }
};

export default remplacementService;
