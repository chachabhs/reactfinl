// src/services/adminservices/affectationService.ts
import api from '../api';
import type { AxiosError } from 'axios';
import type { AffectationFormData, Affictation } from '../../types/admin';

// Correction du endpoint (typo dans le nom)
const ENDPOINT = '/admin/affictations';

export const affectationService = {
  /**
   * Récupère toutes les affectations
   */
  async getAll() {
    try {
      const response = await api.get(ENDPOINT);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error('Erreur lors de la récupération des affectations:', err);

      // Meilleure gestion des erreurs
      if (err.response?.status === 404) {
        throw new Error('Endpoint non trouvé. Vérifiez la configuration des routes.');
      }
      if (err.response?.status === 500) {
        throw new Error('Erreur serveur. Contactez l\'administrateur.');
      }
      throw err;
    }
  },

  /**
   * Récupère une affectation par son ID
   * @param id ID de l'affectation
   */
  async getById(id: number) {
    try {
      const response = await api.get(`${ENDPOINT}/${id}`);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error(`Erreur lors de la récupération de l'affectation ${id}:`, err);

      if (err.response?.status === 404) {
        throw new Error(`Affectation avec ID ${id} non trouvée`);
      }
      throw err;
    }
  },

  /**
   * Crée une nouvelle affectation
   * @param data Données de l'affectation
   */
  async create(data: AffectationFormData) {
    try {
      // Validation des données avant envoi
      if (data.employe_id <= 0 || data.poste_id <= 0 || data.station_id <= 0) {
        throw new Error('Tous les IDs doivent être valides et supérieurs à 0');
      }

      if (!data.date_debut) {
        throw new Error('La date de début est obligatoire');
      }

      const response = await api.post(ENDPOINT, data);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error('Erreur lors de la création de l\'affectation:', err);

      // Gestion détaillée des erreurs
      if (err.response?.status === 422 && (err.response.data as { errors?: Record<string, string[]> }).errors) {
        const errorMessages = Object.values((err.response.data as { errors: Record<string, string[]> }).errors).flat();
        throw new Error(errorMessages.join(', '));
      }

      if (err.response?.status === 400) {
        throw new Error('Données invalides. Vérifiez les IDs saisis.');
      }

      if (err.response?.status === 500) {
        throw new Error('Erreur serveur. Les IDs saisis peuvent ne pas exister dans la base de données.');
      }

      if (err.message) {
        throw err; // Propager les erreurs de validation déjà créées
      }

      throw new Error('Erreur lors de la création de l\'affectation');
    }
  },

  /**
   * Met à jour une affectation existante
   * @param id ID de l'affectation
   * @param data Données à mettre à jour
   */
  async update(id: number, data: Partial<AffectationFormData>) {
    try {
      // Validation des données avant envoi
      if (data.employe_id !== undefined && data.employe_id <= 0) {
        throw new Error('L\'ID employé doit être valide et supérieur à 0');
      }
      if (data.poste_id !== undefined && data.poste_id <= 0) {
        throw new Error('L\'ID poste doit être valide et supérieur à 0');
      }
      if (data.station_id !== undefined && data.station_id <= 0) {
        throw new Error('L\'ID station doit être valide et supérieur à 0');
      }

      const response = await api.put(`${ENDPOINT}/${id}`, data);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error(`Erreur lors de la mise à jour de l'affectation ${id}:`, err);

      if (err.response?.status === 422 && (err.response.data as { errors?: Record<string, string[]> }).errors) {
        const errorMessages = Object.values((err.response.data as { errors: Record<string, string[]> }).errors).flat();
        throw new Error(errorMessages.join(', '));
      }

      if (err.response?.status === 404) {
        throw new Error(`Affectation avec ID ${id} non trouvée`);
      }

      throw err;
    }
  },

  /**
   * Supprime une affectation
   * @param id ID de l'affectation
   */
  async delete(id: number) {
    try {
      const response = await api.delete(`${ENDPOINT}/${id}`);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error(`Erreur lors de la suppression de l'affectation ${id}:`, err);

      if (err.response?.status === 404) {
        throw new Error(`Affectation avec ID ${id} non trouvée`);
      }

      if (err.response?.status === 403) {
        throw new Error('Vous n\'avez pas les permissions pour supprimer cette affectation');
      }

      throw err;
    }
  },

  /**
   * Change le statut d'une affectation
   * @param id ID de l'affectation
   * @param statut Nouveau statut
   */
  async changeStatut(id: number, statut: string) {
    try {
      // Validation du statut
      const validStatuses = ['en_attente', 'active', 'inactive', 'terminee', 'annulee'];
      if (!validStatuses.includes(statut)) {
        throw new Error(`Statut invalide. Les statuts valides sont: ${validStatuses.join(', ')}`);
      }

      const response = await api.put(`${ENDPOINT}/${id}/statut`, { statut });
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error(`Erreur lors du changement de statut de l'affectation ${id}:`, err);

      if (err.response?.status === 404) {
        throw new Error(`Affectation avec ID ${id} non trouvée`);
      }

      throw err;
    }
  },

  /**
   * Récupère les statistiques pour le dashboard
   */
  async getStats() {
    try {
      const response = await api.get(`${ENDPOINT}/dashboard/stats`);
      return response;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error('Erreur lors de la récupération des statistiques:', err);

      // Fallback si l'endpoint stats n'existe pas
      if (err.response?.status === 404) {
        console.warn('Endpoint stats non trouvé, utilisation du fallback');
        return this.getFallbackStats();
      }

      throw err;
    }
  },

  /**
   * Fallback pour les statistiques si l'endpoint n'existe pas
   */
  async getFallbackStats() {
    try {
      const response = await this.getAll();
      const affectations = response.data.data || [];

      const stats = {
        total_affectations: affectations.length,
        actives: affectations.filter((a: Affictation) => a.statut === 'active').length,
        en_attente: affectations.filter((a: Affictation) => a.statut === 'en_attente').length,
        terminees: affectations.filter((a: Affictation) => a.statut === 'terminee').length,
        annulees: affectations.filter((a: Affictation) => a.statut === 'annulee').length,
      };

      return {
        data: stats,
        status: 200,
        statusText: 'OK'
      };
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error('Erreur lors du calcul des statistiques de fallback:', err);
      throw err;
    }
  },

  /**
   * Vérifie si un employé est déjà affecté à une période donnée
   * @param employeId ID de l'employé
   * @param dateDebut Date de début
   * @param dateFin Date de fin
   * @param excludeId ID à exclure (pour les mises à jour)
   */
  async checkEmployeeAvailability(
    employeId: number,
    dateDebut: string,
    dateFin?: string,
    excludeId?: number
  ) {
    try {
      const params = new URLSearchParams({
        employe_id: employeId.toString(),
        date_debut: dateDebut,
        ...(dateFin && { date_fin: dateFin }),
        ...(excludeId && { exclude_id: excludeId.toString() })
      });

      const response = await api.get(`${ENDPOINT}/check-availability?${params}`);
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      console.error('Erreur lors de la vérification de disponibilité:', err);

      // Si l'endpoint n'existe pas, retourner true (ne pas bloquer)
      if (err.response?.status === 404) {
        return { available: true };
      }

      throw err;
    }
  }
};

export default affectationService;
