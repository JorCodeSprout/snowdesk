import { useState } from 'react';
import api from '../services/authService';
import { formatCentsToEuros } from '../utils/currency';
import type { AuthUser } from '../types/auth';
import type { OrderStatus } from '../types/order';

export interface SeasonProgressData {
  total_orders: number;
  total_persons: number;
  days_reserved: number;
  days_used: number;
  days_postponed: number;
  days_to_refund: number;
  utilization_rate_percent: number;
  total_paid_cents: number;
  total_consumed_cents: number;
  total_refunded_cents: number;
  by_status: Record<OrderStatus, number>;
}

export interface ElenaAlertItem {
  id: string;
  order_id: number | null;
  order_number: string | null;
  client_name: string | null;
  severity: 'ready_to_approve' | 'waiting_window' | 'info';
  eligible_date: string | null;
  message: string;
}

interface SeasonDashboardPanelProps {
  user: AuthUser;
  progress: SeasonProgressData | null;
  alerts: ElenaAlertItem[];
  isSimulation: boolean;
  onSelectOrder?: (orderId: number) => void;
}

export function SeasonDashboardPanel({
  user,
  progress,
  alerts,
  isSimulation,
  onSelectOrder,
}: SeasonDashboardPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [downloading, setDownloading] = useState(false);

  if (user.role !== 'admin') {
    return null;
  }

  const handleDownloadCsv = async () => {
    setDownloading(true);
    try {
      const response = await api.get('/analytics/export.csv', {
        params: {
          simulation: isSimulation,
          status: statusFilter,
        },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      const dateStamp = new Date().toISOString().slice(0, 10);
      link.setAttribute('download', `snowdesk-${isSimulation ? 'simulacion-' : 'temporada-'}${dateStamp}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="space-y-4 border border-neutral-300 bg-white p-5 rounded">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-black">Panel de Temporada y Alertas — {user.name}</h2>
          <p className="text-xs text-neutral-600">
            {isSimulation ? 'Mostrando métricas de simulación' : 'Mostrando métricas reales de temporada'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar exportación por estado"
            className="border border-neutral-300 bg-white px-2.5 py-1.5 rounded text-xs text-black"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="delivered">Entregados</option>
            <option value="partial_use">Uso Parcial</option>
            <option value="postponed">Aplazamientos</option>
            <option value="no_show">No-Show</option>
            <option value="cancellation_requested">Solicitud Cancelación</option>
            <option value="refunded">Dinero Devuelto</option>
          </select>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadCsv}
            className="px-3 py-1.5 rounded bg-black text-white text-xs font-medium hover:bg-neutral-800 disabled:opacity-50"
          >
            {downloading ? 'Exportando...' : '📊 Exportar CSV / Excel'}
          </button>
        </div>
      </div>

      {progress && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="border border-neutral-200 p-3 rounded">
            <p className="text-neutral-600">Pedidos / Personas</p>
            <p className="text-base font-bold text-black mt-0.5">
              {progress.total_orders} / {progress.total_persons}
            </p>
          </div>
          <div className="border border-neutral-200 p-3 rounded">
            <p className="text-neutral-600">Uso de días</p>
            <p className="text-base font-bold text-black mt-0.5">
              {progress.days_used} / {progress.days_reserved} ({progress.utilization_rate_percent}%)
            </p>
          </div>
          <div className="border border-neutral-200 p-3 rounded">
            <p className="text-neutral-600">Facturado / Consumido</p>
            <p className="text-base font-bold text-black mt-0.5">
              {formatCentsToEuros(progress.total_paid_cents)} / {formatCentsToEuros(progress.total_consumed_cents)}
            </p>
          </div>
          <div className="border border-neutral-200 p-3 rounded">
            <p className="text-neutral-600">Total devuelto</p>
            <p className="text-base font-bold text-black mt-0.5">
              {formatCentsToEuros(progress.total_refunded_cents)}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black">Alertas activas ({alerts.length})</h3>
        {alerts.length === 0 ? (
          <p className="text-xs text-neutral-600">No hay alertas pendientes en este momento.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className={`border p-3 rounded flex items-center justify-between gap-3 ${
                  alert.severity === 'ready_to_approve'
                    ? 'border-orange-300 bg-orange-50 text-orange-950'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-900'
                }`}
              >
                <span>{alert.message}</span>
                {alert.order_id && onSelectOrder && (
                  <button
                    type="button"
                    onClick={() => onSelectOrder(alert.order_id!)}
                    className="px-2.5 py-1 rounded border border-neutral-800 bg-white text-black font-medium shrink-0"
                  >
                    Ver {alert.order_number}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}