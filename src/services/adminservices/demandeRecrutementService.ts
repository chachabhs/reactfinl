// src/services/adminservices/demandeRecrutementService.ts
import api from '../api';
import type { RecrutementFormData } from '../../types/admin';

const ENDPOINT = '/admin/demandes-recrutement';

export const demandeRecrutementService = {
  /**
   * Récupère toutes les demandes de recrutement
   */
  async getAll() {
    try {
      const response = await api.get(ENDPOINT);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes de recrutement:', error);
      throw error;
    }
  },

  /**
   * Récupère une demande de recrutement par son ID
   * @param id ID de la demande
   */
  async getById(id: number) {
    try {
      const response = await api.get(`${ENDPOINT}/${id}`);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la demande ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée une nouvelle demande de recrutement
   * @param data Données de la demande
   */
  async create(data: RecrutementFormData) {
    try {
      const response = await api.post(ENDPOINT, data);
      return response;
    } catch (error) {
      console.error('Erreur lors de la création de la demande:', error);
      throw error;
    }
  },

  /**
   * Met à jour une demande de recrutement existante
   * @param id ID de la demande
   * @param data Données à mettre à jour
   */
  async update(id: number, data: Partial<RecrutementFormData>) {
    try {
      const response = await api.put(`${ENDPOINT}/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la demande ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime une demande de recrutement
   * @param id ID de la demande
   */
  async delete(id: number) {
    try {
      const response = await api.delete(`${ENDPOINT}/${id}`);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la demande ${id}:`, error);
      throw error;
    }
  },

  /**
   * Change le statut d'une demande de recrutement
   * @param id ID de la demande
   * @param statut Nouveau statut
   */
  async changeStatut(id: number, statut: 'approuve' | 'refuse') {
    try {
      const response = await api.put(`${ENDPOINT}/${id}/statut`, { statut });
      return response;
    } catch (error) {
      console.error(`Erreur lors du changement de statut de la demande ${id}:`, error);
      throw error;
    }
  },

  /**
   * Approuve une demande de recrutement
   * @param id ID de la demande
   */
  async approve(id: number) {
    return this.changeStatut(id, 'approuve');
  },

  /**
   * Refuse une demande de recrutement
   * @param id ID de la demande
   */
  async reject(id: number) {
    return this.changeStatut(id, 'refuse');
  },

  /**
   * Récupère les statistiques pour le dashboard
   */
  async getStats() {
    try {
      const response = await api.get(`${ENDPOINT}/dashboard/stats`);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  }
};

export default demandeRecrutementService;
