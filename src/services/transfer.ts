// services/transfer.ts
import api from './api';
import { Transfer, ApiResponse, PaginatedResponse } from '../types/api';

interface GetAllParams {
  etat?: string;
  searchTerm?: string;
  page?: number;
  perPage?: number;
}

export const transferService = {
  getAll: async (params?: GetAllParams): Promise<{ data: Transfer[]; meta: PaginatedResponse<Transfer>['meta'] | null }> => {
    try {
      const queryParams = new URLSearchParams();

      if (params?.etat && params.etat !== 'all') {
        queryParams.append('etat', params.etat);
      }
      if (params?.searchTerm) {
        queryParams.append('search', params.searchTerm);
      }
      if (params?.page) {
        queryParams.append('page', params.page.toString());
      }
      if (params?.perPage) {
        queryParams.append('per_page', params.perPage.toString());
      }

      const queryString = queryParams.toString();
      const url = queryString ? `/mutations?${queryString}` : '/mutations';

      const response = await api.get(url);

      if (response.data && response.data.success) {
        // Laravel paginated response
        if (response.data.data && response.data.data.data && Array.isArray(response.data.data.data)) {
          return {
            data: response.data.data.data,
            meta: response.data.data.meta,
          };
        }
        // Non-paginated array
        if (Array.isArray(response.data.data)) {
          return { data: response.data.data, meta: null };
        }
        throw new Error('Invalid API response format');
      }
      throw new Error('API call unsuccessful');
    } catch (error) {
      console.error('Erreur lors de la récupération des transferts:', error);
      throw error;
    }
  },

  getById: async (id: number): Promise<ApiResponse<Transfer>> => {
    const response = await api.get<ApiResponse<Transfer>>(`/mutations/${id}`);
    return response.data;
  },

  export: async (params?: { etat?: string; searchTerm?: string }): Promise<Blob> => {
    try {
      const queryParams = new URLSearchParams();

      if (params?.etat && params.etat !== 'all') {
        queryParams.append('etat', params.etat);
      }
      if (params?.searchTerm) {
        queryParams.append('search', params.searchTerm);
      }

      const queryString = queryParams.toString();
      const url = queryString ? `/mutations/exporter?${queryString}` : '/mutations/exporter';

      const response = await api.get(url, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'export des transferts:', error);
      throw error;
    }
  },

  // ... other methods
};
