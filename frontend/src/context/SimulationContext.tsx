import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import api from '../services/authService';

interface SimulationContextValue {
  isSimulation: boolean;
  setIsSimulation: (value: boolean) => void;
  toggleSimulation: () => void;
}

const SimulationContext = createContext<SimulationContextValue | undefined>(undefined);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [isSimulation, setIsSimulation] = useState<boolean>(false);

  useEffect(() => {
    const interceptorId = api.interceptors.request.use((config) => {
      config.headers['X-Simulation-Mode'] = isSimulation ? 'true' : 'false';
      return config;
    });

    return () => {
      api.interceptors.request.eject(interceptorId);
    };
  }, [isSimulation]);

  const toggleSimulation = () => setIsSimulation((prev) => !prev);

  return (
    <SimulationContext.Provider value={{ isSimulation, setIsSimulation, toggleSimulation }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation debe usarse dentro de SimulationProvider');
  }
  return ctx;
}