import { formatCentsToEuros } from '../utils/currency';
import type { AuthUser } from '../types/auth';

interface BreakdownLine {
  person_identifier: string;
  equipment_type: string;
  days_reserved: number;
  days_used: number;
  days_postponed: number;
  paid_cents: number;
  consumed_cents: number;
  refund_cents: number;
}

interface RefundReceiptPrintProps {
  user: AuthUser;
  orderNumber: string;
  clientName: string;
  approvedAt: string;
  lines: BreakdownLine[];
  totalPaidCents: number;
  totalConsumedCents: number;
  totalRefundedCents: number;
}

export function RefundReceiptPrint({
  user,
  orderNumber,
  clientName,
  approvedAt,
  lines,
  totalPaidCents,
  totalConsumedCents,
  totalRefundedCents,
}: RefundReceiptPrintProps) {
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="print:hidden flex justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded bg-black text-white text-sm font-medium hover:bg-neutral-800"
        >
          🖨️ Imprimir comprobante de devolución
        </button>
      </div>

      <div className="border border-neutral-300 bg-white text-black p-6 rounded print:border-0 print:p-0">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
          <div>
            <h2 className="text-xl font-bold">SnowDesk — Comprobante de Devolución</h2>
            <p className="text-sm text-neutral-600">Pedido: {orderNumber} · Cliente: {clientName}</p>
          </div>
          <div className="text-right text-xs text-neutral-600">
            <p>Autorizado por: {user.name}</p>
            <p>Fecha: {approvedAt}</p>
          </div>
        </div>

        <table className="w-full mt-4 text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="py-2">Persona</th>
              <th className="py-2">Material</th>
              <th className="py-2">Res. / Usad. / Apl.</th>
              <th className="py-2 text-right">Pagado</th>
              <th className="py-2 text-right">Consumido</th>
              <th className="py-2 text-right">A devolver</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.person_identifier} className="border-b border-neutral-100">
                <td className="py-2 font-semibold">{line.person_identifier}</td>
                <td className="py-2">{line.equipment_type}</td>
                <td className="py-2">
                  {line.days_reserved}d / {line.days_used}d / {line.days_postponed}d
                </td>
                <td className="py-2 text-right">{formatCentsToEuros(line.paid_cents)}</td>
                <td className="py-2 text-right">{formatCentsToEuros(line.consumed_cents)}</td>
                <td className="py-2 text-right font-semibold">{formatCentsToEuros(line.refund_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 pt-3 border-t border-neutral-300 flex justify-end gap-6 text-sm">
          <span>Pagado: <strong>{formatCentsToEuros(totalPaidCents)}</strong></span>
          <span>Consumido: <strong>{formatCentsToEuros(totalConsumedCents)}</strong></span>
          <span>Total devuelto: <strong>{formatCentsToEuros(totalRefundedCents)}</strong></span>
        </div>
      </div>
    </div>
  );
}