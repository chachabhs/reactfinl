// src/store/leave.ts
import { create } from 'zustand';
import { Conge } from '../types';

// Mock data for demonstration
const MOCK_CONGES: Conge[] = [
  {
    id: 1,
    debut: new Date('2023-06-10'),
    fin: new Date('2023-06-17'),
    status: 'approved',
    nombreJour: 7,
    dateDepart: new Date('2023-06-10'),
    dateRetour: new Date('2023-06-18'),
    typeConge: { id: 1, nom: 'Congé annuel', description: 'Congé payé annuel', nombreMaxJour: 30 },
    employee: { id: 1 } as unknown as Conge['employee'],
  },
  {
    id: 2,
    debut: new Date('2023-07-05'),
    fin: new Date('2023-07-09'),
    status: 'pending',
    nombreJour: 5,
    dateDepart: new Date('2023-07-05'),
    dateRetour: new Date('2023-07-10'),
    typeConge: { id: 1, nom: 'Congé annuel', description: 'Congé payé annuel', nombreMaxJour: 30 },
    employee: { id: 2 } as unknown as Conge['employee'],
  },
  {
    id: 3,
    debut: new Date('2023-05-20'),
    fin: new Date('2023-05-22'),
    status: 'approved',
    nombreJour: 3,
    dateDepart: new Date('2023-05-20'),
    dateRetour: new Date('2023-05-23'),
    typeConge: { id: 2, nom: 'Congé maladie', description: 'Congé pour raison médicale', nombreMaxJour: 15 },
    employee: { id: 3 } as unknown as Conge['employee'],
  },
];

interface LeaveState {
  leaves: Conge[];
  isLoading: boolean;
  error: string | null;
  fetchLeaves: () => Promise<void>;
  fetchEmployeeLeaves: (employeeId: number) => Promise<Conge[]>;
  requestLeave: (leave: Omit<Conge, 'id'>) => Promise<void>;
  updateLeaveStatus: (id: number, status: string) => Promise<void>;
}

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  isLoading: false,
  error: null,

  fetchLeaves: async () => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      set({ leaves: MOCK_CONGES, isLoading: false });
    } catch (error: unknown) {
      let message = 'Erreur lors du chargement des congés';
      if (error && typeof error === 'object' && 'message' in error && typeof (error as { message?: unknown }).message === 'string') {
        message = (error as { message: string }).message;
      }
      set({ error: message, isLoading: false });
    }
  },

  fetchEmployeeLeaves: async (employeeId) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      const employeeLeaves = MOCK_CONGES.filter(leave => 
        leave.employee.id === employeeId
      );
      set({ isLoading: false });
      return employeeLeaves;
    } catch (error: unknown) {
      let message = 'Erreur lors de l\'ajout du congé';
      if (error && typeof error === 'object' && 'message' in error && typeof (error as { message?: unknown }).message === 'string') {
        message = (error as { message: string }).message;
      }
      set({ error: message, isLoading: false });
      return [];
    }
  },

  requestLeave: async (leave) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      const newLeave = {
        ...leave,
        id: Math.max(0, ...get().leaves.map(l => l.id)) + 1,
        status: 'pending'
      };
      set(state => ({ 
        leaves: [...state.leaves, newLeave as Conge],
        isLoading: false 
      }));
    } catch (error: unknown) {
      let message = 'Erreur lors de l\'ajout du congé';
      if (error && typeof error === 'object' && 'message' in error && typeof (error as { message?: unknown }).message === 'string') {
        message = (error as { message: string }).message;
      }
      set({ error: message, isLoading: false });
    }
  },

  updateLeaveStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      set(state => ({
        leaves: state.leaves.map(leave => 
          leave.id === id ? { ...leave, status } : leave
        ),
        isLoading: false
      }));
    } catch (error: unknown) {
      let message = 'Erreur lors de la suppression du congé';
      if (error && typeof error === 'object' && 'message' in error && typeof (error as { message?: unknown }).message === 'string') {
        message = (error as { message: string }).message;
      }
      set({ error: message, isLoading: false });
    }
  },
}));