import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Employee } from '../mock/types';
import { employees } from '../mock/data';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);

  const switchEmployee = useCallback((employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId);
    if (employee) {
      setCurrentEmployee(employee);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentEmployee,
        setCurrentEmployee,
        switchEmployee,
        employeeList: employees,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
