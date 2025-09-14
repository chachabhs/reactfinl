// User and Authentication Types
export interface User {
  id: number;
  username: string;
  password: string;
  role: string;
}

export interface Admin {
  id: number;
  nom: string;
  motDePasse: string;
}

export interface Role {
  id: number;
  role: string;
}

// Employee Types
export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  department?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Poste {
  id: number;
  description: string;
  service: string;
}

export interface Service {
  id: number;
  name: string;
}

export interface Station {
  id: number;
  nom_station: string;
  adresse: string;
  statut: string;
  services: Service[];
}

export interface TypeStation {
  id: number;
  nom: string;
  description: string;
  service: string;
}

// Leave Management Types
export interface Conge {
  id: number;
  debut: Date;
  fin: Date;
  status: string;
  nombreJour: number;
  dateDepart: Date;
  dateRetour: Date;
  typeConge: TypeConge;
  employee: Employee;
}

export interface TypeConge {
  id: number;
  nom: string;
  description: string;
  nombreMaxJour: number;
}

// Attendance Types
export interface Pointage {
  id: number;
  datePointage: Date;
  heureArrivee: Date;
  heureDepart: Date;
  typePointage: string;
  status: string;
  employee: Employee;
}

// Transfer Request Types
export interface DemandeMutation {
  id: number;
  postePresent: string;
  posteDemande: string;
  dateDemande: Date;
  motif: string;
  status: string;
  dateValidation: Date;
  employee: Employee;
}