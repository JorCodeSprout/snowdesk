import { useState } from 'react';
import type { Order } from '../types/order';
import type { AuthUser } from '../types/auth';

interface QuickActionsBarProps {
  order: Order;
  user: AuthUser;
  onDeliverAll: (observations?: string, adminPassword?: string) => Promise<void>;
  onRestoreMax: (observations?: string, adminPassword?: string) => Promise<void>;
  onUseOnePostponeRest: (reason: string, observations?: string, adminPassword?: string) => Promise<void>;
}

const CAN_RESTORE_MAX_STATUSES = [
  'cancellation_requested',
  'partial_use',
  'postponed',
  'no_show',
];

export function QuickActionsBar({
  order,
  user,
  onDeliverAll,
  onRestoreMax,
  onUseOnePostponeRest,
}: QuickActionsBarProps) {
  const [confirmAction, setConfirmAction] = useState<'deliver' | 'restore' | 'postpone' | null>(null);
  const [reason, setReason] = useState('Cierre de pistas');
  const [observations, setObservations] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEmployeeOnRefunded = order.is_refunded && user.role !== 'chief';
  const showRestoreMax =
    !order.is_refunded && CAN_RESTORE_MAX_STATUSES.includes(order.status) ||
    (order.is_refunded && user.role === 'chief');

  if (isEmployeeOnRefunded) {
    return (
      <div className="border border-red-200 bg-red-50 text-red-950 px-3 py-2 rounded text-xs font-medium">
        🔒 Solo lectura · Reembolsado
      </div>
    );
  }

  const executeConfirmed = async () => {
    setSubmitting(true);
    try {
      if (confirmAction === 'deliver') {
        await onDeliverAll(observations || undefined, adminPassword || undefined);
      } else if (confirmAction === 'restore') {
        await onRestoreMax(observations || undefined, adminPassword || undefined);
      } else if (confirmAction === 'postpone') {
        await onUseOnePostponeRest(reason, observations || undefined, adminPassword || undefined);
      }
      setConfirmAction(null);
      setObservations('');
      setAdminPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setConfirmAction('deliver')}
          className="px-3 py-1.5 text-xs font-medium rounded border border-emerald-700 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          ✅ Entregar Todo al 100%
        </button>

        {showRestoreMax && (
          <button
            type="button"
            onClick={() => setConfirmAction('restore')}
            className="px-3 py-1.5 text-xs font-medium rounded border border-neutral-800 bg-white text-black hover:bg-neutral-100"
          >
            🔄 Restaurar valores al máximo
          </button>
        )}

        <button
          type="button"
          onClick={() => setConfirmAction('postpone')}
          className="px-3 py-1.5 text-xs font-medium rounded border border-blue-700 bg-blue-600 text-white hover:bg-blue-700"
        >
          ⚡ Usó 1 día y aplaza el resto (cierre)
        </button>
      </div>

      {confirmAction && (
        <div className="border border-neutral-300 bg-neutral-50 p-3 rounded space-y-2 text-xs">
          <p className="font-semibold text-black">
            Confirmar acción masiva sobre {order.order_number}
          </p>

          {confirmAction === 'postpone' && (
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Motivo (ej. Cierre de pistas)"
              className="w-full border border-neutral-300 bg-white px-2.5 py-1.5 rounded text-black"
            />
          )}

          <input
            type="text"
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Observaciones opcionales"
            className="w-full border border-neutral-300 bg-white px-2.5 py-1.5 rounded text-black"
          />

          {order.is_refunded && user.role === 'chief' && (
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Contraseña de Elena para confirmar modificación"
              className="w-full border border-red-300 bg-white px-2.5 py-1.5 rounded text-black"
            />
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={executeConfirmed}
              className="px-3 py-1 rounded bg-black text-white font-medium disabled:opacity-50"
            >
              {submitting ? 'Aplicando...' : 'Confirmar cambio'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmAction(null)}
              className="px-3 py-1 rounded border border-neutral-300 bg-white text-black"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}