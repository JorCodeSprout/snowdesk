import { useSimulation } from '../context/SimulationContext';

interface SimulationBannerProps {
  onResetSimulation: () => Promise<void>;
  onCreateScenario: () => Promise<void>;
}

export function SimulationBanner({ onResetSimulation, onCreateScenario }: SimulationBannerProps) {
  const { isSimulation, toggleSimulation } = useSimulation();

  return (
    <div
      className={`border px-4 py-2.5 rounded flex flex-wrap items-center justify-between gap-3 text-xs ${
        isSimulation
          ? 'border-amber-400 bg-amber-50 text-amber-950'
          : 'border-neutral-300 bg-neutral-50 text-neutral-800'
      }`}
    >
      <div className="font-medium">
        {isSimulation
          ? '🧪 MODO SIMULACIÓN ACTIVO — Los cambios y pedidos creados aquí están aislados de los datos reales.'
          : 'Modo producción activo — Trabajando con reservas reales.'}
      </div>

      <div className="flex items-center gap-2">
        {isSimulation && (
          <>
            <button
              type="button"
              onClick={onCreateScenario}
              className="px-2.5 py-1 rounded border border-amber-600 bg-white text-amber-950 font-medium hover:bg-amber-100"
            >
              + Pedido de prueba
            </button>
            <button
              type="button"
              onClick={onResetSimulation}
              className="px-2.5 py-1 rounded border border-red-300 bg-white text-red-900 font-medium hover:bg-red-50"
            >
              Limpiar simulación
            </button>
          </>
        )}

        <button
          type="button"
          onClick={toggleSimulation}
          className="px-3 py-1 rounded bg-black text-white font-medium hover:bg-neutral-800"
        >
          {isSimulation ? 'Salir de simulación' : 'Activar simulación'}
        </button>
      </div>
    </div>
  );
}