import type { OrderStatus } from './order';

export interface BoardSectionConfig {
  status: OrderStatus;
  label: string;
  emoji: string;
  badgeClasses: string;
  borderClasses: string;
}

export const BOARD_SECTIONS: BoardSectionConfig[] = [
  {
    status: 'pending',
    label: 'Pendientes',
    emoji: '🟡',
    badgeClasses: 'bg-amber-100 text-amber-950 border-amber-300',
    borderClasses: 'border-amber-300',
  },
  {
    status: 'delivered',
    label: 'Entregados',
    emoji: '🟢',
    badgeClasses: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    borderClasses: 'border-emerald-300',
  },
  {
    status: 'partial_use',
    label: 'Uso Parcial',
    emoji: '🟣',
    badgeClasses: 'bg-purple-100 text-purple-950 border-purple-300',
    borderClasses: 'border-purple-300',
  },
  {
    status: 'postponed',
    label: 'Aplazamientos',
    emoji: '🔵',
    badgeClasses: 'bg-blue-100 text-blue-950 border-blue-300',
    borderClasses: 'border-blue-300',
  },
  {
    status: 'no_show',
    label: 'No-Show',
    emoji: '⚪',
    badgeClasses: 'bg-neutral-200 text-neutral-900 border-neutral-300',
    borderClasses: 'border-neutral-300',
  },
  {
    status: 'cancellation_requested',
    label: 'Solicitud Cancelación',
    emoji: '🟠',
    badgeClasses: 'bg-orange-100 text-orange-950 border-orange-300',
    borderClasses: 'border-orange-300',
  },
  {
    status: 'refunded',
    label: 'Dinero Devuelto',
    emoji: '🔴',
    badgeClasses: 'bg-red-100 text-red-950 border-red-300',
    borderClasses: 'border-red-300',
  },
];