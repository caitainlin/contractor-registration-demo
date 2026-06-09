import { createContext } from 'react';
import type { Employee } from '../mock/types';

export interface AuthState {
  currentEmployee: Employee | null;
  setCurrentEmployee: (employee: Employee | null) => void;
  switchEmployee: (employeeId: string) => void;
  employeeList: Employee[];
}

export const AuthContext = createContext<AuthState | null>(null);
