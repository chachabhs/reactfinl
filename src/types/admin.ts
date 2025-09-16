export interface Admin {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface StationUpdateFormData {
  nom_station: string;
  adresse: string;
  statut: string;
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  station_id: number;
  role_id: number;
  created_at: string;
  updated_at: string;
}

export interface Station {
  id_station: number;
  nom_station: string;
  adresse: string;
  ville: string;
  statut: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: number;
  nom_service: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Poste {
  id: number;
  nom_poste: string;
  description?: string;
  service_id: number;
  id_station?: number;
  created_at: string;
  updated_at: string;
  service?: Service;
  station?: Station;
}

export interface Employee {
  id: number;
  nom: string;
  prenom: string;
  etat_civil: string;
  telephone?: string;
  adresse?: string;
  date_naissance?: string;
  date_recrutement: string;
  statut?: 'actif' | 'inactif' | 'retraite' | 'en_conge' | 'en_formation';
  station_id: number;
  poste_id: number;
  created_at: string;
  updated_at: string;
  station?: Station;
  poste?: Poste;
}

export interface Pointage {
  id: number;
  date: string;
  heure_arrivee?: string;
  heure_depart?: string;
  etat: string;
  remarque?: string;
  employe_id: number;
  planning_id: number;
  created_at: string;
  updated_at: string;
  employee?: Employee;
}

export interface Conge {
  id: number;
  date_debut: string;
  date_fin: string;
  etat: 'en_attente' | 'approuve' | 'refuse' | 'annule';
  date_demande: string;
  employe_id: number;
  type_conge_id: number;
  employe?: {
    id: number;
    nom: string;
    prenom: string;
  };
  type_conge?: {
    id: number;
    nom: string;
  };
}

export interface TypeConge {
  id: number;
  nom: string;
  description?: string;
  jours_alloues: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_conges: number;
  conges_en_attente: number;
  conges_approuves: number;
  conges_refuses: number;
  conges_annules: number;
  conges_par_type: { nom: string; count: number }[];
  conges_prochains: Conge[];
  employes: {
    total: number;
    actifs: number;
  };
  users: {
    total: number;
    roles: { id: number; name: string; users_count: number }[];
  };
  roles: {
    total: number;
  };
  plannings: {
    total: number;
    actifs: number;
  };
  mutations: {
    total: number;
  };
  recrutements: {
    total: number;
  };
  pointages: {
    aujourdhui: number;
  };
  affectations: {
    total: number;
  };
  remplacements: {
    total: number;
  };
  infrastructures: {
    postes: number;
    services: number;
    stations: number;
    types_conges: number;
  };
}

export interface DemandeMutation {
  id: number;
  employe_id: number;
  station_source_id: number;
  station_destination_id: number;
  motif: string;
  etat: 'en_attente' | 'approuvée' | 'refusée';
  date_demande: string;
  created_at: string;
  updated_at: string;
  employe?: Employee;
  station_source?: Station;
  station_destination?: Station;
}



export interface Affictation {
  id: number;
  employe_id: number;
  poste_id: number;
  station_id: number;
  date_debut: string;
  date_fin?: string;
  statut: 'en_attente' | 'active' | 'inactive' | 'terminee' | 'annulee';
  created_at: string;
  updated_at: string;
  employe?: Employee;
  poste?: Poste;
  station?: Station;
}

export interface Remplacement {
  id: number;
  employe_remplace_id: number;
  employe_remplacant_id: number;
  station_id: number;
  poste_id: number;
  type_remplacement: string;
  date_debut_remplacement: string;
  date_fin_remplacement: string;
  motif: string;
  statut: 'en_cours' | 'termine' | 'annule';
  created_at: string;
  updated_at: string;
  employe_remplace?: Employee;
  employe_remplacant?: Employee;
  station?: Station;
  poste?: Poste;
}

export interface Planning {
  id: number;
  shift: string;
  date_debut: string;
  date_fin: string;
  created_at: string;
  updated_at: string;
  employe?: Employee;
}

export interface Candidat {
  id: number;
  nom_candidat: string;
  prenom_candidat: string;
  email_candidat?: string;
  telephone_candidat?: string;
  adresse_candidat?: string;
  experience_professionnelle?: string;
  poste_id?: number;
  station_id?: number;
  created_at: string;
  updated_at: string;
  poste?: Poste;
  station?: Station;
}

// Form Validation Types
export interface PlanningFormData {
  shift: string;
  date_debut: string;
  date_fin: string;
}

export interface PointageFormData {
  date: string;
  heure_arrivee?: string;
  heure_depart?: string;
  etat: string;
  remarque?: string;
  employe_id: number;
  planning_id: number;
}

export interface AffectationFormData {
  employe_id: number;
  poste_id: number;
  station_id: number;
  date_debut: string;
  date_fin?: string;
  statut: 'en_attente' | 'active' | 'inactive' | 'terminee' | 'annulee';
}

export interface CongeFormData {
  date_debut: string;
  date_fin: string;
  etat: 'en_attente' | 'approuve' | 'refuse' | 'annule';
  date_demande: string;
  employe_id: number;
  type_conge_id: number;
}

export interface MutationFormData {
  employe_id: number;
  station_source_id: number;
  station_destination_id: number;
  motif: string;
  etat: 'en_attente' | 'approuvée' | 'refusée';
  date_demande: string;
}

export interface CandidatFormData {
  nom_candidat: string;
  prenom_candidat: string;
  email_candidat?: string;
  telephone_candidat?: string;
  adresse_candidat?: string;
  experience_professionnelle?: string;
  poste_id?: number;
  station_id?: number;
}

export interface EmployeeFormData {
  nom: string;
  prenom: string;
  etat_civil: string;
  telephone?: string;
  adresse?: string;
  date_naissance?: string;
  date_recrutement: string;
  statut?: 'actif' | 'inactif' | 'retraite' | 'en_conge' | 'en_formation';
  station_id: number;
  poste_id: number;
}

export interface PosteFormData {
  nom_poste: string;
  description: string;
  service_id?: number;
  id_station?: number;
}

export interface RemplacementFormData {
  employe_remplacant_id?: number;
  station_id: number;
  poste_id: number;
  type_remplacement: string;
  date_debut_remplacement: string;
  date_fin_remplacement?: string;
  statut: 'en_cours' | 'termine' | 'annule';
}

export interface ServiceFormData {
  name: string;
  description?: string;
}

export interface StationFormData {
  nom_station: string;
  adresse: string;
  ville: string;
  statut: string;
  service_ids: number[];
}

export interface TypeCongeFormData {
  nom: string;
  description?: string;
  jours_alloues: number;
}

export interface RoleFormData {
  name: string;
  description?: string;
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

// Types supplémentaires pour une meilleure couverture
export interface LoginResponse {
  token: string;
  user: Admin;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

// Type guard pour vérifier les réponses API
export function isApiResponse<T>(response: unknown): response is ApiResponse<T> {
  return (
    typeof response === 'object' &&
    response !== null &&
    'success' in response &&
    typeof (response as ApiResponse).success === 'boolean'
  );
}

// Type guard pour les erreurs
export function isErrorResponse(response: unknown): response is ErrorResponse {
  return (
    isApiResponse(response) &&
    response.success === false &&
    'message' in response
  );

}

export interface StationBackend {
  id_station: number | string;
  nom_station: string;
  adresse: string;
  ville?: string;
  statut: string;
  services_count?: number;
  employes_count?: number;
  // si tu charges relations:
  services?: { id: number; nom?: string }[];
  users?: unknown[];
  employes?: unknown[];
  created_at?: string;
  updated_at?: string;
}

// Optionnel : type produit pour l'UI (camelCase)
export interface StationUI {
  id: string;
  nom: string;
  adresse: string;
  statut: string;
  servicesCount: number;
  employesCount: number;
  raw?: StationBackend;
}
// src/types/admin.ts

// Types pour les demandes de recrutement
export interface DemandeRecrutement {
  id: number;
  nom_candidat: string;
  prenom_candidat: string;
  email_candidat?: string;
  telephone_candidat?: string;
  adresse_candidat?: string;
  experience_professionnelle?: string;
  poste_id?: number;
  station_id?: number;
  statut: 'en_attente' | 'en_cours' | 'approuve' | 'refuse' | 'annule';
  created_at: string;
  updated_at: string;
  poste?: Poste;
  station?: Station;
}

export interface RecrutementFormData {
  nom_candidat: string;
  prenom_candidat: string;
  email_candidat?: string;
  telephone_candidat?: string;
  adresse_candidat?: string;
  experience_professionnelle?: string;
  poste_id?: number;
  station_id?: number;
  statut: 'en_attente' | 'en_cours' | 'approuve' | 'refuse' | 'annule';
}

// Interface pour les statistiques du dashboard
export interface RecrutementStats {
  total: number;
  en_attente: number;
  approuvees: number;
  refusees: number;
  par_departement?: { [key: string]: number };
  par_poste?: { [key: string]: number };
  evolution_mensuelle?: { [key: string]: number };
}


