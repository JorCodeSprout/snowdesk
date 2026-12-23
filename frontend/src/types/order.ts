export type OrderStatus =
  | 'pending'
  | 'delivered'
  | 'partial_use'
  | 'postponed'
  | 'no_show'
  | 'cancellation_requested'
  | 'refunded';

export type EquipmentGamma = 'media' | 'alta' | 'infantil' | 'snowboard';

export interface OrderPerson {
  id: number;
  order_id: number;
  person_identifier: string; // P1 .. P20
  gamma: EquipmentGamma;
  equipment_type: string;
  days_reserved: number;
  days_used: number;
  days_postponed: number;
  days_to_refund: number;
  has_helmet: boolean;
  has_locker: boolean;
  individual_notes: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  client_name: string;
  start_date: string;
  end_date: string;
  status: OrderStatus;
  general_notes: string | null;
  cancellation_requested_at: string | null;
  cancellation_reason: string | null;
  is_simulation: boolean;
  is_refunded: boolean;
  persons_count?: number;
  persons?: OrderPerson[];
  // Presentes solo cuando el usuario autenticado es Elena (admin)
  created_at_real?: string | null;
  created_at_real_badge?: string | null;
  total_paid_cents?: number;
  total_consumed_cents?: number | null;
  total_refunded_cents?: number | null;
}