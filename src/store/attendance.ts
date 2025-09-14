import { create } from 'zustand';
import { Pointage } from '../types';

// Mock data for demonstration
const MOCK_POINTAGES: Pointage[] = [
  {
    id: 1,
    datePointage: new Date('2023-05-15'),
    heureArrivee: new Date('2023-05-15T08:00:00'),
    heureDepart: new Date('2023-05-15T16:00:00'),
    typePointage: 'normal',
    status: 'present',
    employee: { id: 1 } as import('../types').Employee,
  },
  {
    id: 2,
    datePointage: new Date('2023-05-15'),
    heureArrivee: new Date('2023-05-15T07:45:00'),
    heureDepart: new Date('2023-05-15T16:15:00'),
    typePointage: 'normal',
    status: 'present',
    employee: { id: 2 } as import('../types').Employee,
  },
  {
    id: 3,
    datePointage: new Date('2023-05-15'),
    heureArrivee: new Date('2023-05-15T08:30:00'),
    heureDepart: new Date('2023-05-15T15:45:00'),
    typePointage: 'normal',
    status: 'present',
    employee: { id: 3 } as import('../types').Employee,
  },
];

interface AttendanceState {
  attendanceRecords: Pointage[];
  isLoading: boolean;
  error: string | null;
  fetchAttendance: () => Promise<void>;
  fetchEmployeeAttendance: (employeeId: number) => Promise<Pointage[]>;
  recordAttendance: (attendance: Omit<Pointage, 'id'>) => Promise<void>;
  updateAttendance: (id: number, data: Partial<Pointage>) => Promise<void>;
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  attendanceRecords: [],
  isLoading: false,
  error: null,

  fetchAttendance: async () => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      set({ attendanceRecords: MOCK_POINTAGES, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch attendance records', 
        isLoading: false 
      });
    }
  },

  fetchEmployeeAttendance: async (employeeId) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      const records = MOCK_POINTAGES.filter(record => 
        record.employee.id === employeeId
      );
      set({ isLoading: false });
      return records;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch employee attendance', 
        isLoading: false 
      });
      return [];
    }
  },

  recordAttendance: async (attendance) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      const newAttendance = {
        ...attendance,
        id: Math.max(0, ...get().attendanceRecords.map(a => a.id)) + 1
      };
      set(state => ({ 
        attendanceRecords: [...state.attendanceRecords, newAttendance as Pointage],
        isLoading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to record attendance', 
        isLoading: false 
      });
    }
  },

  updateAttendance: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      set(state => ({
        attendanceRecords: state.attendanceRecords.map(record => 
          record.id === id ? { ...record, ...data } : record
        ),
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update attendance record', 
        isLoading: false 
      });
    }
  },
}));