// src/types/api.ts
// ✅ Utilisateur authentifié
export interface User {
  id: number;
  name: string;
  role: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

// ✅ Service
export interface Service {
  id_service: number;
  nom_service: string;
}

// ✅ Station avec relation Service[]
export interface Station {
  id_station: number;
  nom_station: string;
  adresse: string;
  statut: string;
  services?: Service[]; // optionnel car dépend de l'API
}

// ✅ Poste
export interface Poste {
  id_poste: number;
  nom_poste: string;
}

// ✅ Enums Laravel
export type StatusType = 'actif' | 'inactif';
export type PointageStatus = 'present' | 'absent' | 'late';
export type DemandeStatus = 'pending' | 'approved' | 'rejected';

// ✅ Employé avec relations optionnelles
// src/types/employee.ts

// src/types/api.ts
export interface Employee {
  id: number; // Laravel utilise 'id' et non 'id_employe'
  nom: string;
  prenom: string;
  telephone: string;
  adresse: string;
  date_naissance: string;
  date_recrutement: string;
  station_id: number;
  poste_id: number;
  epouse?: string;
  etat_civil?: string;
  statut: 'actif' | 'inactif'; // Laravel utilise 'statut' et non 'status'
  created_at?: string;
  updated_at?: string;
  station?: Station;
  poste?: Poste;
}

// ✅ Pointage / Présence
export interface AttendanceRecord {
  id_pointage: number;
  date: string;
  heure_arrivee: string | null;
  heure_depart: string | null;
  etat: string;
  remarque: string | null;
  employe_id: number;
  employe?: {
    id_employe: number;
    nom: string;
    prenom: string;
    // أي خصائص أخرى تريدها من جدول employes
  }
}

// ✅ Congé
// types/api.ts
export interface Leave {
  id_conge: number;
  date_debut: string;
  date_fin: string;
  etat: 'en_attente' | 'approuvée' | 'refusée';
  date_demande: string;
  employe_id: number;
  type_conge_id: number;
   // ✅ Champs manquants ajoutés
  priorite?: 'basse' | 'moyenne' | 'haute'; // optionnel si pas toujours présent
  motif?: string; // raison du congé
  employe?: {
    id_employe: number;
    nom: string;
    prenom: string;
  };
  type_conge?: {
    id_type_conge: number;
    nom: string;
    description: string;
    nombre_max_jour: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// ✅ Mutation / Demande de transfert
// types/api.ts
export interface Transfer {
  id: number;
  employe_id: number;
  station_source_id: number;
  station_destination_id: number;
  motif: string;
  date_demande: string;
  etat: 'en attente' | 'approuvée' | 'refusée';
  employe?: {
    id: number;
    nom: string;
    prenom: string;
  };
  station_source?: {
    id_station: number;
    nom_station: string;
  };
  station_destination?: {
    id_station: number;
    nom_station: string;
  };
}


// ✅ Réponse d'une API simple
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status?: number;
}

// ✅ Réponse paginée (ex: Laravel Resource::collection(...))
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}
