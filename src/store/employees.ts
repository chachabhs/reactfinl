// src/store/employees.ts
import { create } from 'zustand';
import { employeeService } from '../services/employee';
import { Employee } from '../types/api';

interface EmployeeState {
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
  fetchEmployees: () => Promise<void>;
  addEmployee: (employee: Partial<Employee>) => Promise<void>;
  updateEmployee: (id: number, data: Partial<Employee>) => Promise<void>;
  deleteEmployee: (id: number) => Promise<void>;
  getEmployeeById: (id: number) => Employee | undefined;
}

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: [],
  isLoading: false,
  error: null,

  fetchEmployees: async () => {
    set({ isLoading: true, error: null });
    try {
      const employees = await employeeService.getAll();
      set({ employees, isLoading: false });
    } catch (error: unknown) {
      let message = 'Erreur lors du chargement des employés';
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof (error.response as { data?: { message?: string } }).data?.message === 'string'
      ) {
        message = (error.response as { data: { message: string } }).data.message;
      }
      set({ error: message, isLoading: false });
    }
  },

  addEmployee: async (employee) => {
    set({ isLoading: true, error: null });
    try {
      const newEmployee = await employeeService.create(employee);
      set(state => ({
        employees: [...state.employees, newEmployee],
        isLoading: false
      }));
    } catch (error: unknown) {
      let message = 'Erreur lors de l\'ajout de l\'employé';
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof (error.response as { data?: { message?: string } }).data?.message === 'string'
      ) {
        message = (error.response as { data: { message: string } }).data.message;
      }
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateEmployee: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updatedEmployee = await employeeService.update(id, data);
      set(state => ({
        employees: state.employees.map(employee =>
          employee.id === id ? updatedEmployee : employee
        ),
        isLoading: false
      }));
    } catch (error: unknown) {
      let message = 'Erreur lors de la modification de l\'employé';
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof (error.response as { data?: { message?: string } }).data?.message === 'string'
      ) {
        message = (error.response as { data: { message: string } }).data.message;
      }
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  deleteEmployee: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await employeeService.delete(id);
      set(state => ({
        employees: state.employees.filter(employee => employee.id !== id),
        isLoading: false
      }));
    } catch (error: unknown) {
      let message = 'Erreur lors de la suppression de l\'employé';
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof (error.response as { data?: { message?: string } }).data?.message === 'string'
      ) {
        message = (error.response as { data: { message: string } }).data.message;
      }
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  getEmployeeById: (id) => {
    return get().employees.find(employee => employee.id === id);
  }
}));