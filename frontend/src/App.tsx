import React, { useState, useMemo, useEffect } from 'react';

// ============================================================================
// CONFIGURACIÓN DE API Y CONSTANTES DE SNOWDESK
// ============================================================================
const API_BASE_URL = 'http://localhost:8000/api';
const DEFAULT_ADMIN_EMAIL = 'elena@snowdesk.local';
const DEFAULT_ADMIN_PASSWORD = 'SnowDesk2026!';
const DEFAULT_EMPLOYEE_PASSWORD = 'SnowDesk2026!';

// ============================================================================
// ICONOS SVG NATIVOS (SIN DEPENDENCIA DE LUCIDE-REACT)
// ============================================================================
type IconProps = { className?: string };

const IconSearch = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const IconCalendar = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const IconClock = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const IconLock = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconUnlock = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </svg>
);

const IconCheckCircle = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconRotateCcw = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const IconPrinter = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9V2h12v7" />
    <rect x="6" y="14" width="12" height="8" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
  </svg>
);

const IconAlertTriangle = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m10.29 3.86-8.6 14.86A2 2 0 0 0 3.4 21.7h17.2a2 2 0 0 0 1.71-2.98L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
);

const IconPlus = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconUsers = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconShieldCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconFileSpreadsheet = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M8 13h8M8 17h8M12 10v10" />
  </svg>
);

const IconX = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const IconArrowUpDown = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
  </svg>
);

const IconFlaskConical = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 3h6M10 3v6.5L4.5 19.5A1 1 0 0 0 5.4 21h13.2a1 1 0 0 0 .9-1.5L14 9.5V3" />
  </svg>
);

const IconEuro = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 7.5a6.5 6.5 0 1 0 0 9M5 10h9M5 14h8" />
  </svg>
);

const IconUserCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="m16 11 2 2 4-4" />
  </svg>
);

const IconChevronRight = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const IconMenu = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const IconLogOut = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
);

// ============================================================================
// TIPOS DE DOMINIO
// ============================================================================
type OrderStatus =
  | 'pending'
  | 'delivered'
  | 'partial_use'
  | 'postponed'
  | 'no_show'
  | 'cancellation_requested'
  | 'refunded';

type ActivePage = 'board' | 'season' | 'employees' | 'profile';

interface PersonSpec {
  person_identifier?: string;
  gamma?: string;
  equipment_type?: string;
  days_reserved?: number;
  days_used?: number;
  days_postponed?: number;
  has_helmet?: boolean;
  has_locker?: boolean;
  individual_notes?: string;
}

interface PersonItem {
  id: number;
  person_identifier: string;
  gamma: string;
  equipment_type: string;
  days_reserved: number;
  days_used: number;
  days_postponed: number;
  has_helmet: boolean;
  has_locker: boolean;
  individual_notes: string;
}

interface PersonFinancials {
  paidCents: number;
  consumedCents: number;
  refundCents: number;
  daysNotUsed: number;
}

interface PersonLineSummary extends PersonItem, PersonFinancials {
  usageType: string;
}

interface OrderFinancialSummary {
  lines: PersonLineSummary[];
  totalPaidCents: number;
  totalConsumedCents: number;
  totalRefundCents: number;
  hasLockerPending: boolean;
}

interface AuditEntry {
  at: string;
  actor: string;
  text: string;
  is_admin_override: boolean;
}

interface OrderItem {
  id: number;
  order_number: string;
  client_name: string;
  start_date: string;
  end_date: string;
  status: OrderStatus;
  created_at_real: string;
  general_notes: string;
  cancellation_reason: string;
  frozen_refund: OrderFinancialSummary | null;
  audit_history: AuditEntry[];
  persons: PersonItem[];
}

interface CurrentUser {
  role: 'admin' | 'sub_admin' | 'employee';
  name: string;
  code: string | null;
  email: string | null;
}

interface EmployeeAccount {
  id: number;
  name: string;
  code: string;
  password: string;
  active: boolean;
  createdAt: string;
}

interface ConfirmDialogState {
  title: string;
  message: string;
  onConfirm: () => void;
}

interface PasswordModalTarget {
  orderId: number;
  actionType: 'unlock';
}

interface GroupPreset {
  type: 'all_max' | 'all_1' | 'all_0';
  label: string;
}

interface StatusConfigItem {
  key: OrderStatus;
  label: string;
  emoji: string;
  badgeClass: string;
  tabActiveClass: string;
}

// ============================================================================
// 1. TARIFARIO OFICIAL EN CÉNTIMOS ENTEROS (1 A 7 DÍAS)
// ============================================================================
const PRICING_TABLE: Record<string, number[]> = {
  'Media - E. Completo': [1200, 2200, 3200, 4200, 5200, 6200, 7200],
  'Media - Ski + Bastón': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
  'Media - Botas adulto': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
  'Media - Bastones': [570, 1000, 1300, 1600, 1800, 1900, 2100],
  'Alta - E. Completo': [2000, 3800, 5600, 7400, 9200, 11000, 12800],
  'Alta - Ski + Bastón': [1700, 3200, 4700, 6200, 7700, 9200, 10700],
  'Alta - Botas': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
  'Infantil - E. Completo': [1200, 2200, 3200, 4200, 5200, 6200, 7200],
  'Infantil - Ski + Bastón': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
  'Infantil - Botas': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
  'Snowboard - E. Completo': [1400, 2600, 3800, 5000, 6200, 7400, 8600],
  'Snowboard - Tabla': [1200, 2200, 3200, 4200, 5200, 6200, 7200],
  'Snowboard - Botas': [1000, 1800, 2600, 3400, 4200, 5000, 5800],
};

const HELMET_PRICES_CENTS: number[] = [350, 700, 1000, 1200, 1500, 1800, 2100];
const EQUIPMENT_OPTIONS: string[] = Object.keys(PRICING_TABLE);

function getPriceCentsForDays(category: string, days: number): number {
  if (!days || days <= 0) return 0;
  const row = PRICING_TABLE[category];
  if (!row) return 0;
  if (days <= 7) return row[days - 1];
  const extraPerDay = row[6] - row[5];
  return row[6] + (days - 7) * extraPerDay;
}

function getHelmetCentsForDays(hasHelmet: boolean, days: number): number {
  if (!hasHelmet || !days || days <= 0) return 0;
  if (days <= 7) return HELMET_PRICES_CENTS[days - 1];
  return HELMET_PRICES_CENTS[6] + (days - 7) * 300;
}

function formatCents(cents: number): string {
  return (
    (cents / 100).toLocaleString('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' €'
  );
}

function calculatePersonFinancials(person: PersonItem): PersonFinancials {
  const paidEquipment = getPriceCentsForDays(person.equipment_type, person.days_reserved);
  const paidHelmet = getHelmetCentsForDays(person.has_helmet, person.days_reserved);
  const paidCents = paidEquipment + paidHelmet;

  const consumedEquipment = getPriceCentsForDays(person.equipment_type, person.days_used);
  const consumedHelmet = getHelmetCentsForDays(person.has_helmet, person.days_used);
  const consumedCents = consumedEquipment + consumedHelmet;

  const refundCents = Math.max(0, paidCents - consumedCents);
  const daysNotUsed = Math.max(0, person.days_reserved - person.days_used);

  return {
    paidCents,
    consumedCents,
    refundCents,
    daysNotUsed,
  };
}

function calculateOrderFinancials(order: OrderItem): OrderFinancialSummary {
  let totalPaidCents = 0;
  let totalConsumedCents = 0;
  let totalRefundCents = 0;
  let hasLockerPending = false;

  const lines: PersonLineSummary[] = (order.persons || []).map((p) => {
    const fin = calculatePersonFinancials(p);
    totalPaidCents += fin.paidCents;
    totalConsumedCents += fin.consumedCents;
    totalRefundCents += fin.refundCents;
    if (p.has_locker) hasLockerPending = true;

    let usageType = '100% usado';
    if (p.days_used === 0) usageType = 'Sin usar (0 días)';
    else if (p.days_used < p.days_reserved) usageType = 'Uso parcial';

    return {
      ...p,
      ...fin,
      usageType,
    };
  });

  return {
    lines,
    totalPaidCents,
    totalConsumedCents,
    totalRefundCents,
    hasLockerPending,
  };
}

// ============================================================================
// 2. UTILIDADES DE FECHAS Y REGLA FECHA FIN + 2 DÍAS
// ============================================================================
function parseISODate(dateStr: string): Date {
  const [y, m, d] = String(dateStr || '2026-11-24').split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function addDaysToISO(dateStr: string, days: number): string {
  const date = parseISODate(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

function formatDateES(dateStr: string): string {
  if (!dateStr) return '';
  const clean = String(dateStr).slice(0, 10);
  const [y, m, d] = clean.split('-');
  if (!y || !m || !d) return clean;
  return `${d}/${m}/${y}`;
}

function isCancellationEligible(order: OrderItem, logicalDateStr: string): boolean {
  const unlockDateStr = addDaysToISO(order.end_date, 2);
  return logicalDateStr > unlockDateStr;
}

function getCancellationUnlockDate(order: OrderItem): string {
  return addDaysToISO(order.end_date, 3);
}

// ============================================================================
// 3. DATOS INICIALES PRECARGADOS (#4521 A #4530) + DATOS SANDBOX
// ============================================================================
function buildPersons(specs: PersonSpec[]): PersonItem[] {
  return specs.map((s, idx) => ({
    id: idx + 1,
    person_identifier: s.person_identifier || `P${idx + 1}`,
    gamma: s.gamma || (s.equipment_type ? s.equipment_type.split(' - ')[0] : 'Media'),
    equipment_type: s.equipment_type || 'Media - E. Completo',
    days_reserved: Number(s.days_reserved) || 1,
    days_used: Number(s.days_used) || 0,
    days_postponed: Number(s.days_postponed) || 0,
    has_helmet: Boolean(s.has_helmet),
    has_locker: Boolean(s.has_locker),
    individual_notes: s.individual_notes || '',
  }));
}

const VALID_STATUS_KEYS = new Set<OrderStatus>([
  'pending',
  'delivered',
  'partial_use',
  'postponed',
  'no_show',
  'cancellation_requested',
  'refunded',
]);

interface RawApiOrder {
  id?: number;
  order_number?: string;
  client_name?: string;
  customer_name?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  created_at_real?: string;
  general_notes?: string;
  cancellation_reason?: string;
  frozen_refund?: OrderFinancialSummary | null;
  audit_history?: AuditEntry[];
  persons?: PersonSpec[];
  order_people?: PersonSpec[];
  order_persons?: PersonSpec[];
}

function normalizeApiOrder(raw: RawApiOrder, index = 0): OrderItem {
  const incomingStatus = raw.status as OrderStatus | undefined;
  const safeStatus: OrderStatus =
    incomingStatus && VALID_STATUS_KEYS.has(incomingStatus) ? incomingStatus : 'pending';
  const rawPersons = Array.isArray(raw.persons)
    ? raw.persons
    : Array.isArray(raw.order_people)
    ? raw.order_people
    : Array.isArray(raw.order_persons)
    ? raw.order_persons
    : [];

  return {
    id: raw.id ?? 5000 + index,
    order_number: raw.order_number || `#${raw.id ?? 5000 + index}`,
    client_name: raw.client_name || raw.customer_name || 'Cliente sin nombre',
    start_date: String(raw.start_date || '2026-11-24').slice(0, 10),
    end_date: String(raw.end_date || raw.start_date || '2026-11-24').slice(0, 10),
    status: safeStatus,
    created_at_real: raw.created_at_real || '05/12/2026 22:00',
    general_notes: raw.general_notes || '',
    cancellation_reason: raw.cancellation_reason || '',
    frozen_refund: raw.frozen_refund || null,
    audit_history: Array.isArray(raw.audit_history) ? raw.audit_history : [],
    persons: buildPersons(rawPersons),
  };
}

const INITIAL_REAL_ORDERS: OrderItem[] = [
  {
    id: 4521,
    order_number: '#4521',
    client_name: 'Javier Morales',
    start_date: '2026-11-22',
    end_date: '2026-11-24',
    status: 'delivered',
    created_at_real: '18/11/2026 17:42',
    general_notes: 'Entrega completa realizada sin incidencias en tienda principal.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '22/11/2026 09:05',
        actor: 'Empleado S1001',
        text: 'Entrega 100% del material confirmada.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      {
        equipment_type: 'Alta - E. Completo',
        days_reserved: 3,
        days_used: 3,
        has_helmet: true,
        individual_notes: 'Esquí 175cm',
      },
      {
        equipment_type: 'Media - E. Completo',
        days_reserved: 3,
        days_used: 3,
        has_helmet: true,
        individual_notes: 'Botas talla 39',
      },
    ]),
  },
  {
    id: 4522,
    order_number: '#4522',
    client_name: 'Marta Domínguez',
    start_date: '2026-11-21',
    end_date: '2026-11-25',
    status: 'partial_use',
    created_at_real: '15/11/2026 11:20',
    general_notes: 'P2 y P3 regresan antes por lesión leve en rodilla; P1 continúa los 5 días.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '23/11/2026 16:30',
        actor: 'Empleado S1001',
        text: 'Registrado uso parcial en P2 (2/5 días) y P3 (3/5 días).',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      {
        equipment_type: 'Alta - E. Completo',
        days_reserved: 5,
        days_used: 5,
        has_helmet: true,
        individual_notes: 'Completa los 5 días',
      },
      {
        equipment_type: 'Media - E. Completo',
        days_reserved: 5,
        days_used: 2,
        has_helmet: true,
        individual_notes: 'Devuelve material tras 2º día',
      },
      {
        equipment_type: 'Infantil - E. Completo',
        days_reserved: 5,
        days_used: 3,
        has_helmet: true,
        individual_notes: 'Devuelve material tras 3º día',
      },
    ]),
  },
  {
    id: 4523,
    order_number: '#4523',
    client_name: 'Alejandro Ruiz',
    start_date: '2026-11-24',
    end_date: '2026-11-27',
    status: 'postponed',
    created_at_real: '19/11/2026 20:14',
    general_notes: 'Aplazado antes de entrega por temporal en carretera. Pendiente de nueva fecha.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '24/11/2026 08:40',
        actor: 'Empleado S1001',
        text: 'Aplazamiento completo antes de recoger material.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Snowboard - E. Completo', days_reserved: 4, days_used: 0, days_postponed: 4, has_helmet: true },
      { equipment_type: 'Snowboard - E. Completo', days_reserved: 4, days_used: 0, days_postponed: 4, has_helmet: false },
    ]),
  },
  {
    id: 4524,
    order_number: '#4524',
    client_name: 'Sofía Navarro',
    start_date: '2026-11-23',
    end_date: '2026-11-26',
    status: 'postponed',
    created_at_real: '17/11/2026 14:08',
    general_notes: 'Usaron 1 día y se aplazan 3 días restantes por cierre de remontes por viento.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '24/11/2026 09:15',
        actor: 'Empleado S1001',
        text: 'Aplicado: Usó 1 día y aplaza el resto (3 días).',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Alta - Ski + Bastón', days_reserved: 4, days_used: 1, days_postponed: 3, has_helmet: false },
      { equipment_type: 'Alta - Botas', days_reserved: 4, days_used: 1, days_postponed: 3, has_helmet: false },
      { equipment_type: 'Media - E. Completo', days_reserved: 4, days_used: 1, days_postponed: 3, has_helmet: true },
    ]),
  },
  {
    id: 4525,
    order_number: '#4525',
    client_name: 'David Ortega',
    start_date: '2026-11-23',
    end_date: '2026-11-24',
    status: 'no_show',
    created_at_real: '20/11/2026 22:51',
    general_notes: 'No se presentó en tienda el día de inicio ni avisó.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '23/11/2026 18:00',
        actor: 'Empleado S1001',
        text: 'Marcado como No-Show al cierre de jornada.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Media - E. Completo', days_reserved: 2, days_used: 0, has_helmet: true },
      { equipment_type: 'Media - Ski + Bastón', days_reserved: 2, days_used: 0, has_helmet: false },
    ]),
  },
  {
    id: 4526,
    order_number: '#4526',
    client_name: 'Lucía Fernández',
    start_date: '2026-11-22',
    end_date: '2026-11-23',
    status: 'cancellation_requested',
    created_at_real: '14/11/2026 09:33',
    general_notes: 'Solicita cancelación por gripe antes de retirar material. En espera de cumplir Fecha Fin + 2 días.',
    cancellation_reason: 'Enfermedad justificada antes de recogida.',
    frozen_refund: null,
    audit_history: [
      {
        at: '22/11/2026 10:12',
        actor: 'Empleado S1001',
        text: 'Solicitud de cancelación registrada.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Alta - E. Completo', days_reserved: 2, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 2, days_used: 0, has_helmet: true },
    ]),
  },
  {
    id: 4527,
    order_number: '#4527',
    client_name: 'Pablo Herrera',
    start_date: '2026-11-19',
    end_date: '2026-11-21',
    status: 'cancellation_requested',
    created_at_real: '10/11/2026 18:05',
    general_notes: 'Plazo Fecha Fin + 2 días superado. Listo para revisión y aprobación de Elena.',
    cancellation_reason: 'Cancelación de viaje por motivos laborales.',
    frozen_refund: null,
    audit_history: [
      {
        at: '19/11/2026 09:00',
        actor: 'Empleado S1001',
        text: 'Solicitud de cancelación enviada a administración.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Media - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Media - E. Completo', days_reserved: 3, days_used: 0, has_helmet: false },
    ]),
  },
  {
    id: 4528,
    order_number: '#4528',
    client_name: 'Carmen Vázquez',
    start_date: '2026-11-18',
    end_date: '2026-11-20',
    status: 'cancellation_requested',
    created_at_real: '08/11/2026 12:47',
    general_notes: 'Cancelación de reserva con varios artículos sueltos (tablas, botas, bastones y cascos).',
    cancellation_reason: 'Imposibilidad de desplazamiento del grupo.',
    frozen_refund: null,
    audit_history: [
      {
        at: '18/11/2026 08:50',
        actor: 'Empleado S1001',
        text: 'Solicitud de cancelación registrada.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Snowboard - Tabla', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Snowboard - Botas', days_reserved: 3, days_used: 0, has_helmet: false },
      { equipment_type: 'Alta - Ski + Bastón', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Media - Bastones', days_reserved: 3, days_used: 0, has_helmet: false },
    ]),
  },
  {
    id: 4529,
    order_number: '#4529',
    client_name: 'Grupo Colegio Sierra Nevada',
    start_date: '2026-11-24',
    end_date: '2026-11-26',
    status: 'pending',
    created_at_real: '05/11/2026 16:19',
    general_notes: 'Grupo escolar de 15 personas. Revisar tallas infantil y media antes de entregar.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '05/11/2026 16:19',
        actor: 'Sistema Web',
        text: 'Reserva de grupo creada (15 personas).',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Infantil - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
      { equipment_type: 'Media - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true, individual_notes: 'Monitor 1' },
      { equipment_type: 'Media - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true, individual_notes: 'Monitor 2' },
      { equipment_type: 'Media - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true, individual_notes: 'Monitor 3' },
      { equipment_type: 'Alta - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true, individual_notes: 'Coordinador' },
      { equipment_type: 'Snowboard - E. Completo', days_reserved: 3, days_used: 0, has_helmet: true },
    ]),
  },
  {
    id: 4530,
    order_number: '#4530',
    client_name: 'Raúl Mendoza',
    start_date: '2026-11-24',
    end_date: '2026-11-28',
    status: 'pending',
    created_at_real: '21/11/2026 19:55',
    general_notes: 'Incluye guardaesquís en P1 y P2 (tarifa pendiente de configurar en sistema).',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '21/11/2026 19:55',
        actor: 'Sistema Web',
        text: 'Reserva creada con extras de casco y guardaesquís.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      {
        equipment_type: 'Alta - E. Completo',
        days_reserved: 5,
        days_used: 0,
        has_helmet: true,
        has_locker: true,
        individual_notes: 'Guardaesquís taquilla 14',
      },
      {
        equipment_type: 'Snowboard - E. Completo',
        days_reserved: 5,
        days_used: 0,
        has_helmet: true,
        has_locker: true,
        individual_notes: 'Guardaesquís taquilla 15',
      },
      { equipment_type: 'Media - Ski + Bastón', days_reserved: 5, days_used: 0, has_helmet: false, has_locker: false },
    ]),
  },
];

const INITIAL_SANDBOX_ORDERS: OrderItem[] = [
  {
    id: 9001,
    order_number: '#SIM-101',
    client_name: 'Cliente Prueba Sandbox',
    start_date: '2026-11-20',
    end_date: '2026-11-23',
    status: 'partial_use',
    created_at_real: '12/11/2026 10:00',
    general_notes: 'Pedido aislado en Modo Simulación para probar devoluciones sin afectar datos reales.',
    cancellation_reason: '',
    frozen_refund: null,
    audit_history: [
      {
        at: '24/11/2026 10:00',
        actor: 'Simulación',
        text: 'Pedido generado en entorno de simulación.',
        is_admin_override: false,
      },
    ],
    persons: buildPersons([
      { equipment_type: 'Alta - E. Completo', days_reserved: 4, days_used: 2, has_helmet: true },
      { equipment_type: 'Media - E. Completo', days_reserved: 4, days_used: 0, has_helmet: false },
    ]),
  },
];

// ============================================================================
// 4. CONFIGURACIÓN DE LOS 7 ESTADOS OPERATIVOS
// ============================================================================
const STATUS_CONFIG: StatusConfigItem[] = [
  {
    key: 'pending',
    label: 'Pendientes',
    emoji: '🟡',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    tabActiveClass: 'border-amber-500 bg-amber-50 text-amber-950',
  },
  {
    key: 'delivered',
    label: 'Entregados',
    emoji: '🟢',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    tabActiveClass: 'border-emerald-600 bg-emerald-50 text-emerald-950',
  },
  {
    key: 'partial_use',
    label: 'Uso Parcial',
    emoji: '🟣',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    tabActiveClass: 'border-purple-600 bg-purple-50 text-purple-950',
  },
  {
    key: 'postponed',
    label: 'Aplazamientos',
    emoji: '📅',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    tabActiveClass: 'border-blue-600 bg-blue-50 text-blue-950',
  },
  {
    key: 'no_show',
    label: 'No-Show',
    emoji: '👻',
    badgeClass: 'bg-neutral-200 text-neutral-800 border-neutral-300',
    tabActiveClass: 'border-neutral-700 bg-neutral-100 text-neutral-950',
  },
  {
    key: 'cancellation_requested',
    label: 'Solicitud Cancelación',
    emoji: '🟠',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
    tabActiveClass: 'border-orange-600 bg-orange-50 text-orange-950',
  },
  {
    key: 'refunded',
    label: 'Dinero Devuelto',
    emoji: '💸',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    tabActiveClass: 'border-rose-700 bg-rose-50 text-rose-950',
  },
];

// ============================================================================
// 5. COMPONENTE PRINCIPAL DE LA APLICACIÓN
// ============================================================================
export default function App() {
  const [employees, setEmployees] = useState<EmployeeAccount[]>([
    {
      id: 1,
      name: 'Empleado S1001',
      code: 'S1001',
      password: DEFAULT_EMPLOYEE_PASSWORD,
      active: true,
      createdAt: '01/11/2026',
    },
    {
      id: 2,
      name: 'Lucía',
      code: 'S45',
      password: DEFAULT_EMPLOYEE_PASSWORD,
      active: true,
      createdAt: '03/11/2026',
    },
    {
      id: 3,
      name: 'Marcos',
      code: 'S1024',
      password: DEFAULT_EMPLOYEE_PASSWORD,
      active: true,
      createdAt: '10/11/2026',
    },
  ]);

  // Estado de autenticación: arranca en null para mostrar la pantalla de Login
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loginMode, setLoginMode] = useState<'admin' | 'employee'>('admin');
  const [loginEmail, setLoginEmail] = useState<string>(DEFAULT_ADMIN_EMAIL);
  const [loginCode, setLoginCode] = useState<string>('S1001');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loginSubmitting, setLoginSubmitting] = useState<boolean>(false);

  const [activePage, setActivePage] = useState<ActivePage>('board');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [logicalDate, setLogicalDate] = useState<string>('2026-11-24');

  const [isSimulation, setIsSimulation] = useState<boolean>(false);
  const [realOrders, setRealOrders] = useState<OrderItem[]>(INITIAL_REAL_ORDERS);
  const [simOrders, setSimOrders] = useState<OrderItem[]>(INITIAL_SANDBOX_ORDERS);

  const [activeTab, setActiveTab] = useState<OrderStatus>('pending');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'start_date' | 'order_number'>('start_date');

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [passwordModalTarget, setPasswordModalTarget] = useState<PasswordModalTarget | null>(null);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [unlockedRefundOrderIds, setUnlockedRefundOrderIds] = useState<number[]>([]);

  const [showPricingModal, setShowPricingModal] = useState<boolean>(false);
  const [refundModalOrder, setRefundModalOrder] = useState<OrderItem | null>(null);
  const [printPreviewOrder, setPrintPreviewOrder] = useState<OrderItem | null>(null);
  const [showNewSimOrderModal, setShowNewSimOrderModal] = useState<boolean>(false);

  const [newEmpName, setNewEmpName] = useState<string>('');
  const [newEmpCode, setNewEmpCode] = useState<string>('');
  const [newEmpPassword, setNewEmpPassword] = useState<string>('');
  const [newEmpError, setNewEmpError] = useState<string>('');

  const [profileName, setProfileName] = useState<string>('Elena');
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState<string>('');
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string>('');
  const [showNoRecoveryNotice, setShowNoRecoveryNotice] = useState<boolean>(false);

  const [simClientName, setSimClientName] = useState<string>('Cliente Simulado');
  const [simStartDate, setSimStartDate] = useState<string>('2026-11-24');
  const [simDays, setSimDays] = useState<number>(3);
  const [simPersonsCount, setSimPersonsCount] = useState<number>(2);
  const [simEquipment, setSimEquipment] = useState<string>('Media - E. Completo');
  const [simHasHelmet, setSimHasHelmet] = useState<boolean>(true);
  const [simHasLocker, setSimHasLocker] = useState<boolean>(false);

  const isAdmin = currentUser?.role === 'admin';
  const isSubAdmin = currentUser?.role === 'sub_admin';
  const canManageUsers = currentUser?.role === 'admin' || currentUser?.role === 'sub_admin';
  const orders = isSimulation ? simOrders : realOrders;
  const setOrders = isSimulation ? setSimOrders : setRealOrders;

  const notify = (text: string) => {
    setToastMessage(text);
    setTimeout(() => {
      setToastMessage((prev) => (prev === text ? null : prev));
    }, 3500);
  };

  const apiFetch = async (path: string, options: RequestInit = {}) => {
    const token = typeof window !== 'undefined' ? window.sessionStorage.getItem('snowdesk_token') : null;
    const extraHeaders: Record<string, string> = {};
    if (options.headers) {
      new Headers(options.headers).forEach((value, key) => {
        extraHeaders[key] = value;
      });
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(isSimulation ? { 'X-Simulation-Mode': '1' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extraHeaders,
    };

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  };

  useEffect(() => {
    if (!currentUser) return;
    const token = typeof window !== 'undefined' ? window.sessionStorage.getItem('snowdesk_token') : null;
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch('/orders');
        const list: RawApiOrder[] | null = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : null;
        if (!cancelled && list && list.length > 0) {
          setRealOrders(list.map((item, idx) => normalizeApiOrder(item, idx)));
        }
      } catch {
        // Mantiene los pedidos precargados si la API no tiene datos o responde error
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);

    try {
      if (loginMode === 'admin') {
        const emailClean = loginEmail.trim().toLowerCase();

        // Intentar validar primero contra la API (bloqueando sub_admin por correo con 403)
        try {
          const authRes = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ login: emailClean, email: emailClean, password: loginPassword }),
          });

          if (authRes.status === 403) {
            const errPayload = await authRes.json().catch(() => null);
            setLoginError(
              errPayload?.message || 'El rol sub_admin debe acceder con código de acceso y contraseña, no con correo.'
            );
            return;
          }

          if (authRes.ok) {
            const payload = await authRes.json();
            if (payload?.token && typeof window !== 'undefined') {
              window.sessionStorage.setItem('snowdesk_token', payload.token);
            }
          }
        } catch {
          // Si Laravel no está levantado en este momento, permite continuar en entorno local
        }

        if (emailClean !== DEFAULT_ADMIN_EMAIL || loginPassword !== DEFAULT_ADMIN_PASSWORD) {
          setLoginError('Correo o contraseña de administración incorrectos.');
          return;
        }

        const adminUser: CurrentUser = {
          role: 'admin',
          name: 'Elena',
          code: null,
          email: DEFAULT_ADMIN_EMAIL,
        };
        setCurrentUser(adminUser);
        setProfileName('Elena');
        setActivePage('board');
        setSelectedOrderId(null);
        setLoginPassword('');
        notify('Bienvenida, Elena (Administración)');
      } else {
        const codeClean = loginCode.trim().toUpperCase();
        const emp = employees.find((item) => item.code === codeClean && item.active);
        const validLocalPassword = emp ? loginPassword === emp.password : false;

        let resolvedRole: CurrentUser['role'] = 'employee';
        let resolvedName = emp?.name || codeClean;
        let apiAuthenticated = false;

        try {
          const authRes = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ login: codeClean, code: codeClean, password: loginPassword }),
          });

          if (authRes.status === 403) {
            const errPayload = await authRes.json().catch(() => null);
            setLoginError(
              errPayload?.message || 'El rol sub_admin debe acceder con código de acceso y contraseña.'
            );
            return;
          }

          if (authRes.ok) {
            const payload = await authRes.json();
            apiAuthenticated = true;
            if (payload?.token && typeof window !== 'undefined') {
              window.sessionStorage.setItem('snowdesk_token', payload.token);
            }
            if (payload?.user?.role === 'sub_admin' || payload?.user?.role === 'employee') {
              resolvedRole = payload.user.role;
            }
            if (payload?.user?.name) {
              resolvedName = payload.user.name;
            }
          }
        } catch {
          // Continuación local si el backend está apagado
        }

        if (!apiAuthenticated && (!emp || !validLocalPassword)) {
          setLoginError('Código de acceso o contraseña incorrectos.');
          return;
        }

        const loggedUser: CurrentUser = {
          role: resolvedRole,
          name: resolvedName,
          code: codeClean,
          email: null,
        };
        setCurrentUser(loggedUser);
        setProfileName(resolvedName);
        setActivePage('board');
        setSelectedOrderId(null);
        setUnlockedRefundOrderIds([]);
        setLoginPassword('');
        notify(
          resolvedRole === 'sub_admin'
            ? `Sesión iniciada como ${resolvedName} (Sub-admin · ${codeClean})`
            : `Sesión iniciada como ${resolvedName} (${codeClean})`
        );
      }
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('snowdesk_token');
    }
    setCurrentUser(null);
    setSelectedOrderId(null);
    setUnlockedRefundOrderIds([]);
    setMobileMenuOpen(false);
    setLoginPassword('');
    setLoginError('');
  };

  const countsByStatus = useMemo<Record<OrderStatus, number>>(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      delivered: 0,
      partial_use: 0,
      postponed: 0,
      no_show: 0,
      cancellation_requested: 0,
      refunded: 0,
    };
    orders.forEach((o) => {
      counts[o.status] += 1;
    });
    return counts;
  }, [orders]);

  const cancellationStats = useMemo(() => {
    const allCancel = orders.filter((o) => o.status === 'cancellation_requested');
    const ready = allCancel.filter((o) => isCancellationEligible(o, logicalDate));
    const waiting = allCancel.filter((o) => !isCancellationEligible(o, logicalDate));
    return { allCancel, ready, waiting };
  }, [orders, logicalDate]);

  const elenaAlerts = useMemo(() => {
    const readyCancellations = cancellationStats.ready.length;
    const pendingRefundReview = orders.filter((o) => o.status === 'partial_use').length;
    return { readyCancellations, pendingRefundReview };
  }, [cancellationStats.ready.length, orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders
      .filter((o) => o.status === activeTab)
      .filter((o) => {
        if (!q) return true;
        const matchOrder = o.order_number.toLowerCase().includes(q);
        const matchClient = o.client_name.toLowerCase().includes(q);
        const matchNotes = (o.general_notes || '').toLowerCase().includes(q);
        const matchCount = `${o.persons.length} personas`.includes(q) || String(o.persons.length) === q;
        const matchMaterial = o.persons.some(
          (p) =>
            p.equipment_type.toLowerCase().includes(q) ||
            (p.individual_notes || '').toLowerCase().includes(q)
        );
        return matchOrder || matchClient || matchNotes || matchCount || matchMaterial;
      })
      .sort((a, b) => {
        if (sortBy === 'order_number') {
          return a.id - b.id;
        }
        return a.start_date.localeCompare(b.start_date) || a.id - b.id;
      });
  }, [orders, activeTab, searchQuery, sortBy]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const isOrderLocked = (order: OrderItem): boolean => {
    if (order.status !== 'refunded') return false;
    if (!isAdmin) return true;
    return !unlockedRefundOrderIds.includes(order.id);
  };

  const mutateOrder = (
    orderId: number,
    updater: (order: OrderItem) => OrderItem,
    auditText: string,
    isOverride = false
  ) => {
    const actorLabel = isAdmin
      ? 'Elena (Admin)'
      : isSubAdmin
      ? `${currentUser?.name || 'Sub-admin'} (${currentUser?.code || ''})`
      : `${currentUser?.name || 'Empleado'} (${currentUser?.code || ''})`;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated = updater(o);
        return {
          ...updated,
          audit_history: auditText
            ? [
                {
                  at: `${formatDateES(logicalDate)} 10:45`,
                  actor: actorLabel,
                  text: auditText,
                  is_admin_override: isOverride,
                },
                ...o.audit_history,
              ]
            : o.audit_history,
        };
      })
    );
  };

  const handleDeliverAll100 = (order: OrderItem) => {
    if (isOrderLocked(order)) return;
    const wasRefunded = order.status === 'refunded';
    mutateOrder(
      order.id,
      (o) => ({
        ...o,
        status: 'delivered',
        frozen_refund: null,
        persons: o.persons.map((p) => ({
          ...p,
          days_used: p.days_reserved,
          days_postponed: 0,
        })),
      }),
      'Entrega 100% aplicada a todo el grupo.',
      wasRefunded
    );
    notify(`Pedido ${order.order_number} marcado como Entregado al 100%.`);
  };

  const handleRestoreMax = (order: OrderItem) => {
    if (isOrderLocked(order)) return;
    const wasRefunded = order.status === 'refunded';
    mutateOrder(
      order.id,
      (o) => ({
        ...o,
        status: 'delivered',
        frozen_refund: null,
        persons: o.persons.map((p) => ({
          ...p,
          days_used: p.days_reserved,
          days_postponed: 0,
        })),
      }),
      'Restaurados todos los días al máximo contratado.',
      wasRefunded
    );
    notify(`Valores restaurados al máximo en ${order.order_number}.`);
  };

  const handleUsed1DayPostponeRest = (order: OrderItem) => {
    if (isOrderLocked(order)) return;
    const wasRefunded = order.status === 'refunded';
    mutateOrder(
      order.id,
      (o) => ({
        ...o,
        status: 'postponed',
        frozen_refund: null,
        persons: o.persons.map((p) => {
          const used = Math.min(1, p.days_reserved);
          const postponed = Math.max(0, p.days_reserved - used);
          return {
            ...p,
            days_used: used,
            days_postponed: postponed,
          };
        }),
      }),
      'Aplicado: Usó 1 día y aplaza el resto por cierre.',
      wasRefunded
    );
    notify(`${order.order_number} movido a Aplazamientos (1 día usado + resto aplazado).`);
  };

  const handleChangeStatus = (order: OrderItem, nextStatus: OrderStatus, reasonLabel: string) => {
    if (isOrderLocked(order)) return;
    const wasRefunded = order.status === 'refunded';
    mutateOrder(
      order.id,
      (o) => ({
        ...o,
        status: nextStatus,
        frozen_refund: nextStatus === 'refunded' ? o.frozen_refund : null,
        persons:
          nextStatus === 'no_show' || nextStatus === 'cancellation_requested'
            ? o.persons.map((p) => ({ ...p, days_used: 0, days_postponed: 0 }))
            : nextStatus === 'postponed'
            ? o.persons.map((p) => ({
                ...p,
                days_postponed: Math.max(0, p.days_reserved - p.days_used),
              }))
            : o.persons,
      }),
      reasonLabel,
      wasRefunded
    );
    notify(`Estado de ${order.order_number} actualizado.`);
  };

  const applyGroupPreset = (order: OrderItem, preset: GroupPreset) => {
    if (isOrderLocked(order)) return;
    setConfirmDialog({
      title: 'Confirmar ajuste masivo en el grupo',
      message: `¿Aplicar "${preset.label}" a las ${order.persons.length} personas del pedido ${order.order_number}?`,
      onConfirm: () => {
        const wasRefunded = order.status === 'refunded';
        mutateOrder(
          order.id,
          (o) => {
            const updatedPersons = o.persons.map((p) => {
              if (preset.type === 'all_1') {
                return { ...p, days_used: 1, days_postponed: 0 };
              }
              if (preset.type === 'all_0') {
                return { ...p, days_used: 0, days_postponed: 0 };
              }
              return { ...p, days_used: p.days_reserved, days_postponed: 0 };
            });

            let nextStatus: OrderStatus = o.status;
            if (preset.type === 'all_max') nextStatus = 'delivered';
            else if (preset.type === 'all_1') nextStatus = 'partial_use';

            return {
              ...o,
              status: nextStatus,
              persons: updatedPersons,
            };
          },
          `Ajuste grupal aplicado: ${preset.label}.`,
          wasRefunded
        );
        setConfirmDialog(null);
        notify(`Aplicado "${preset.label}" en ${order.order_number}.`);
      },
    });
  };

  const updatePersonField = (
    order: OrderItem,
    personId: number,
    field: keyof PersonItem,
    value: number | boolean | string
  ) => {
    if (isOrderLocked(order)) return;
    const wasRefunded = order.status === 'refunded';
    mutateOrder(
      order.id,
      (o) => {
        const updatedPersons = o.persons.map((p) => {
          if (p.id !== personId) return p;
          const next: PersonItem = { ...p, [field]: value };
          if (field === 'days_used') {
            const clamped = Math.max(0, Math.min(p.days_reserved, Number(value) || 0));
            next.days_used = clamped;
            if (next.days_used + next.days_postponed > p.days_reserved) {
              next.days_postponed = Math.max(0, p.days_reserved - clamped);
            }
          }
          if (field === 'days_postponed') {
            const clamped = Math.max(
              0,
              Math.min(Math.max(0, p.days_reserved - p.days_used), Number(value) || 0)
            );
            next.days_postponed = clamped;
          }
          return next;
        });

        return {
          ...o,
          persons: updatedPersons,
        };
      },
      `Actualizado ${String(field)} en persona ${personId}.`,
      wasRefunded
    );
  };

  const handleConfirmRefund = (order: OrderItem) => {
    if (!isAdmin) return;
    const summary = calculateOrderFinancials(order);
    mutateOrder(
      order.id,
      (o) => ({
        ...o,
        status: 'refunded',
        frozen_refund: summary,
      }),
      `Devolución confirmada por Elena por ${formatCents(summary.totalRefundCents)}. Pedido bloqueado.`,
      false
    );
    setRefundModalOrder(null);
    notify(`Devolución de ${formatCents(summary.totalRefundCents)} confirmada en ${order.order_number}.`);
  };

  const handleVerifyAdminPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin || !passwordModalTarget) return;

    if (passwordInput !== DEFAULT_ADMIN_PASSWORD) {
      setPasswordError('Contraseña de administración incorrecta.');
      return;
    }

    setUnlockedRefundOrderIds((prev) =>
      prev.includes(passwordModalTarget.orderId) ? prev : [...prev, passwordModalTarget.orderId]
    );
    setPasswordModalTarget(null);
    setPasswordInput('');
    setPasswordError('');
    notify('Pedido desbloqueado con contraseña de Elena (excepción registrada en auditoría).');
  };

  const handleAddEmployee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNewEmpError('');
    const cleanName = newEmpName.trim();
    const cleanCode = newEmpCode.trim().toUpperCase();
    const cleanPassword = newEmpPassword.trim();

    if (cleanName.length < 2) {
      setNewEmpError('Introduce un nombre válido.');
      return;
    }
    if (!/^S\d{2,4}$/.test(cleanCode)) {
      setNewEmpError('El código debe seguir el formato S + 2 a 4 dígitos (ej. S12, S214, S1001).');
      return;
    }
    if (employees.some((emp) => emp.code === cleanCode)) {
      setNewEmpError('Ese código de empleado ya existe.');
      return;
    }
    if (cleanPassword.length < 6) {
      setNewEmpError('La contraseña del empleado debe tener al menos 6 caracteres.');
      return;
    }

    setEmployees((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: cleanName,
        code: cleanCode,
        password: cleanPassword,
        active: true,
        createdAt: formatDateES(logicalDate),
      },
    ]);
    setNewEmpName('');
    setNewEmpCode('');
    setNewEmpPassword('');
    notify(`Empleado ${cleanName} (${cleanCode}) creado con contraseña propia.`);
  };

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileError('');
    setProfileMessage(null);

    const cleanName = profileName.trim();
    if (cleanName.length < 2) {
      setProfileError('El nombre visible debe tener al menos 2 caracteres.');
      return;
    }

    const wantsPasswordChange = Boolean(currentPasswordInput || newPasswordInput || confirmNewPasswordInput);
    if (wantsPasswordChange) {
      if (isAdmin) {
        if (currentPasswordInput !== DEFAULT_ADMIN_PASSWORD) {
          setProfileError('La contraseña actual de Elena no es correcta.');
          return;
        }
        if (newPasswordInput.length < 6) {
          setProfileError('La nueva contraseña debe tener al menos 6 caracteres.');
          return;
        }
        if (newPasswordInput !== confirmNewPasswordInput) {
          setProfileError('La nueva contraseña y su confirmación no coinciden.');
          return;
        }
      } else {
        const empRecord = employees.find((emp) => emp.code === currentUser.code);
        const expectedPass = empRecord ? empRecord.password : DEFAULT_EMPLOYEE_PASSWORD;
        if (currentPasswordInput !== expectedPass) {
          setProfileError('La contraseña actual no es correcta.');
          return;
        }
        if (newPasswordInput.length < 6) {
          setProfileError('La nueva contraseña debe tener al menos 6 caracteres.');
          return;
        }
        if (newPasswordInput !== confirmNewPasswordInput) {
          setProfileError('La nueva contraseña y su confirmación no coinciden.');
          return;
        }
        setEmployees((prev) =>
          prev.map((emp) =>
            emp.code === currentUser.code ? { ...emp, name: cleanName, password: newPasswordInput } : emp
          )
        );
      }
    }

    setCurrentUser((prev) => (prev ? { ...prev, name: cleanName } : prev));
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmNewPasswordInput('');
    setProfileMessage(
      wantsPasswordChange
        ? 'Nombre y contraseña actualizados (código y rol permanecen inmutables).'
        : 'Nombre actualizado (código y rol permanecen inmutables).'
    );
    notify('Perfil actualizado correctamente.');
  };

  const handleCreateSimulatedOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const count = Math.max(1, Math.min(20, Number(simPersonsCount) || 1));
    const days = Math.max(1, Math.min(7, Number(simDays) || 1));
    const nextNum = 100 + simOrders.length + 1;
    const endDate = addDaysToISO(simStartDate, days - 1);
    const specs: PersonSpec[] = Array.from({ length: count }, (_, i) => ({
      person_identifier: `P${i + 1}`,
      equipment_type: simEquipment,
      days_reserved: days,
      days_used: 0,
      has_helmet: simHasHelmet,
      has_locker: simHasLocker,
      individual_notes: `P${i + 1} en simulación.`,
    }));

    const newSim: OrderItem = {
      id: Date.now(),
      order_number: `#SIM-${nextNum}`,
      client_name: simClientName.trim() || 'Cliente Simulado',
      start_date: simStartDate,
      end_date: endDate,
      status: 'pending',
      created_at_real: `${formatDateES(logicalDate)} 10:44`,
      general_notes: 'Pedido creado desde el simulador de reservas.',
      cancellation_reason: '',
      frozen_refund: null,
      audit_history: [
        {
          at: `${formatDateES(logicalDate)} 10:44`,
          actor: isAdmin
            ? 'Elena (Admin)'
            : `${currentUser?.name || 'Empleado'} (${currentUser?.code || ''})`,
          text: 'Reserva simulada creada en estado Pendiente.',
          is_admin_override: false,
        },
      ],
      persons: buildPersons(specs),
    };

    try {
      await apiFetch('/simulation/scenario', {
        method: 'POST',
        body: JSON.stringify({
          client_name: newSim.client_name,
          start_date: newSim.start_date,
          end_date: newSim.end_date,
          status: 'pending',
          persons: specs,
        }),
      });
    } catch {
      // Si el backend no requiere o no responde en este paso, el pedido local queda creado en 'pending'
    }

    setSimOrders((prev) => [newSim, ...prev]);
    setShowNewSimOrderModal(false);
    setActiveTab('pending');
    notify(`Pedido simulado ${newSim.order_number} creado en Pendientes.`);
  };

  const handleResetSimulation = async () => {
    try {
      await apiFetch('/simulation/reset', { method: 'POST' });
    } catch {
      // Reinicio local si no hay conexión activa
    }
    setSimOrders(INITIAL_SANDBOX_ORDERS);
    setSelectedOrderId(null);
    notify('Datos de simulación reiniciados.');
  };

  const handleExportCSV = () => {
    if (!isAdmin) return;
    const headers = [
      'Pedido',
      'Cliente',
      'Fecha Inicio',
      'Fecha Fin',
      'Estado',
      'Personas',
      'Pagado (EUR)',
      'Consumido (EUR)',
      'Devolucion (EUR)',
    ];
    const rows = orders.map((o) => {
      const fin = o.frozen_refund || calculateOrderFinancials(o);
      const statusLabel = STATUS_CONFIG.find((s) => s.key === o.status)?.label || o.status;
      return [
        o.order_number,
        `"${o.client_name}"`,
        o.start_date,
        o.end_date,
        `"${statusLabel}"`,
        o.persons.length,
        (fin.totalPaidCents / 100).toFixed(2),
        (fin.totalConsumedCents / 100).toFixed(2),
        (fin.totalRefundCents / 100).toFixed(2),
      ].join(';');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `snowdesk_temporada_${logicalDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('Archivo CSV descargado correctamente.');
  };

  const seasonStats = useMemo(() => {
    let totalPaid = 0;
    let totalRefunded = 0;

    orders.forEach((o) => {
      const fin = o.frozen_refund || calculateOrderFinancials(o);
      totalPaid += fin.totalPaidCents;
      if (o.status === 'refunded') {
        totalRefunded += fin.totalRefundCents;
      }
    });

    const incidences =
      countsByStatus.partial_use +
      countsByStatus.postponed +
      countsByStatus.no_show +
      countsByStatus.cancellation_requested;

    return {
      totalOrders: orders.length,
      delivered: countsByStatus.delivered,
      pending: countsByStatus.pending,
      incidences,
      partialUse: countsByStatus.partial_use,
      postponed: countsByStatus.postponed,
      noShow: countsByStatus.no_show,
      cancellations: countsByStatus.cancellation_requested,
      refundedCount: countsByStatus.refunded,
      totalPaid,
      totalRefunded,
    };
  }, [orders, countsByStatus]);

  const activeStatusConfig = useMemo(
    () => STATUS_CONFIG.find((s) => s.key === activeTab) || STATUS_CONFIG[0],
    [activeTab]
  );

  // ==========================================================================
  // PANTALLA DE LOGIN INICIAL
  // ==========================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-neutral-100 text-neutral-950 font-sans flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-neutral-200 bg-neutral-50">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-neutral-950 text-white flex items-center justify-center font-bold text-lg tracking-tight">
                SD
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-neutral-950">SnowDesk</h1>
                <p className="text-xs text-neutral-600">Acceso al sistema de alquileres de esquí</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-5 bg-neutral-200/70 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('admin');
                  setLoginError('');
                }}
                className={`py-2 px-3 rounded-lg transition-all ${
                  loginMode === 'admin'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-700 hover:text-neutral-950'
                }`}
              >
                👑 Administración
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode('employee');
                  setLoginError('');
                }}
                className={`py-2 px-3 rounded-lg transition-all ${
                  loginMode === 'employee'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-700 hover:text-neutral-950'
                }`}
              >
                👤 Código de acceso
              </button>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            {loginMode === 'admin' ? (
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Correo de administración
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="elena@snowdesk.local"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Código de acceso (empleado / sub_admin)
                </label>
                <input
                  type="text"
                  required
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  placeholder="S1001"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm uppercase font-mono focus:outline-none focus:border-neutral-950"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                required
                autoFocus
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Introduce tu contraseña"
                className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full py-2.5 px-4 bg-neutral-950 text-white rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-60"
            >
              {loginSubmitting ? 'Verificando acceso...' : 'Iniciar sesión'}
            </button>

            <div className="pt-3 border-t border-neutral-100 text-[11px] text-neutral-500 space-y-1">
              <p>
                <strong>Admin:</strong> acceso con correo de administración.
              </p>
              <p>
                <strong>Empleado / Sub-admin:</strong> acceso obligatorio con código y contraseña.
              </p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white text-neutral-950 select-none">
      <div className="p-4 border-b border-neutral-200 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-neutral-950 text-white flex items-center justify-center font-bold text-base tracking-tight">
              SD
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-none">SnowDesk</h1>
              <p className="text-[11px] text-neutral-500 mt-0.5">Alquileres de Esquí</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100"
            aria-label="Cerrar menú"
          >
            <IconX className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-neutral-950 truncate">{currentUser.name}</p>
            <p className="text-[11px] text-neutral-500 truncate">
              {isAdmin
                ? 'Administración'
                : isSubAdmin
                ? `Sub-admin · ${currentUser.code}`
                : `Empleado · ${currentUser.code}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Cerrar sesión"
            className="px-2.5 py-1.5 border border-neutral-300 bg-white text-neutral-800 rounded-md text-[11px] font-semibold hover:bg-neutral-100 flex items-center gap-1 shrink-0"
          >
            <IconLogOut className="w-3.5 h-3.5" /> Salir
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Apartados Operativos (7)
          </p>
          <nav className="space-y-1">
            {STATUS_CONFIG.map((tab) => {
              const isSelected = activePage === 'board' && activeTab === tab.key;
              const count = countsByStatus[tab.key] || 0;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActivePage('board');
                    setActiveTab(tab.key);
                    setSelectedOrderId(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-all border ${
                    isSelected
                      ? `${tab.tabActiveClass} border font-semibold shadow-xs`
                      : 'border-transparent text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-sm">{tab.emoji}</span>
                    <span className="truncate">{tab.label}</span>
                    {tab.key === 'refunded' && <IconLock className="w-3 h-3 text-rose-800 shrink-0" />}
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${tab.badgeClass}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Gestión y Consulta
          </p>
          <nav className="space-y-1">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActivePage('season');
                  setSelectedOrderId(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                  activePage === 'season'
                    ? 'bg-neutral-950 text-white font-semibold'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>📊 Progreso de Temporada</span>
              </button>
            )}

            {canManageUsers && (
              <button
                type="button"
                onClick={() => {
                  setActivePage('employees');
                  setSelectedOrderId(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                  activePage === 'employees'
                    ? 'bg-neutral-950 text-white font-semibold'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>👥 Gestión de Empleados</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setActivePage('profile');
                setProfileName(currentUser.name);
                setProfileError('');
                setProfileMessage(null);
                setShowNoRecoveryNotice(false);
                setSelectedOrderId(null);
                setMobileMenuOpen(false);
              }}
              className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activePage === 'profile'
                  ? 'bg-neutral-950 text-white font-semibold'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <span>🔑 Mi Cuenta y Contraseña</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPricingModal(true);
                setMobileMenuOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-neutral-700 hover:bg-neutral-100 flex items-center gap-2 transition-colors"
            >
              <span>📋 Tarifario Oficial</span>
            </button>
          </nav>
        </div>
      </div>

      <div className="p-3 border-t border-neutral-200 bg-neutral-50 space-y-2.5">
        <div className="bg-white border border-neutral-200 rounded-lg p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span className="flex items-center gap-1 font-medium">
              <IconCalendar className="w-3.5 h-3.5 text-neutral-600" /> Reloj lógico
            </span>
            {logicalDate !== '2026-11-24' && (
              <button
                type="button"
                onClick={() => setLogicalDate('2026-11-24')}
                className="text-neutral-600 hover:text-black underline"
              >
                Reiniciar
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <strong className="text-xs font-bold text-neutral-950">{formatDateES(logicalDate)}</strong>
            <button
              type="button"
              onClick={() => {
                const next = addDaysToISO(logicalDate, 3);
                setLogicalDate(next);
                notify(`Reloj lógico avanzado +3 días (${formatDateES(next)})`);
              }}
              title="Avanzar el reloj lógico +3 días para comprobar solicitudes de cancelación"
              className="px-2.5 py-1 bg-neutral-900 text-white rounded text-[11px] font-semibold hover:bg-neutral-800"
            >
              +3 días
            </button>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-900">🧪 Modo Simulación</span>
            <button
              type="button"
              role="switch"
              aria-checked={isSimulation}
              onClick={() => {
                const next = !isSimulation;
                setIsSimulation(next);
                setSelectedOrderId(null);
                notify(next ? 'Modo Simulación activado' : 'Vuelta a Datos Reales de tienda');
              }}
              className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                isSimulation ? 'bg-neutral-950 justify-end' : 'bg-neutral-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
            </button>
          </div>

          {isSimulation ? (
            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setShowNewSimOrderModal(true);
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-1.5 px-2 bg-neutral-900 text-white rounded text-[11px] font-medium hover:bg-neutral-800 flex items-center justify-center gap-1"
              >
                <IconPlus className="w-3 h-3" /> Nuevo pedido
              </button>
              <button
                type="button"
                onClick={handleResetSimulation}
                title="Reiniciar simulación"
                className="p-1.5 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-100"
              >
                <IconRotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-neutral-500 leading-tight">
              Aísla pruebas sin alterar reservas reales.
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950 font-sans flex">
      <aside className="hidden lg:block w-72 shrink-0 border-r border-neutral-200 bg-white sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10 border-r border-neutral-200">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {isSimulation && (
          <div className="bg-neutral-900 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <IconFlaskConical className="w-4 h-4 text-amber-300 shrink-0" />
              <span>MODO SIMULACIÓN — Entorno aislado: las reservas reales no se modifican.</span>
            </div>
            <button
              type="button"
              onClick={() => setShowNewSimOrderModal(true)}
              className="px-2.5 py-1 bg-white text-black rounded text-xs font-semibold hover:bg-neutral-200 flex items-center gap-1"
            >
              <IconPlus className="w-3.5 h-3.5" /> Simular Reserva
            </button>
          </div>
        )}

        <header className="bg-white border-b border-neutral-200 sticky top-0 z-20">
          <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                aria-label="Abrir menú lateral"
              >
                <IconMenu className="w-5 h-5" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-neutral-950">
                    {activePage === 'board' && `${activeStatusConfig.emoji} ${activeStatusConfig.label}`}
                    {activePage === 'season' && '📊 Progreso de Temporada'}
                    {activePage === 'employees' && '👥 Gestión de Empleados'}
                    {activePage === 'profile' && '🔑 Mi Cuenta y Contraseña'}
                  </h2>
                  {activePage === 'board' && (
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${activeStatusConfig.badgeClass}`}
                    >
                      {countsByStatus[activeTab] || 0}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500">
                  {activePage === 'board' && 'Gestión operativa de mostrador y desglose individual P1–P20'}
                  {activePage === 'season' && 'Indicadores globales, distribución por estado y exportación'}
                  {activePage === 'employees' && 'Control de cuentas operativas de mostrador (código SXX–SXXXX)'}
                  {activePage === 'profile' && 'Actualiza tu nombre o contraseña (código y rol son inmutables)'}
                </p>
              </div>
            </div>

            {activePage === 'board' && (
              <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end max-w-xl w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <IconSearch className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar nº reserva (#4521), cliente, material o personas..."
                    className="w-full pl-9 pr-8 py-1.5 bg-neutral-50 border border-neutral-300 rounded-lg text-xs sm:text-sm focus:bg-white focus:outline-none focus:border-neutral-950"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                    >
                      <IconX className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center bg-white border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs shrink-0">
                  <IconArrowUpDown className="w-3.5 h-3.5 text-neutral-500 mr-1.5" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'start_date' | 'order_number')}
                    className="bg-transparent font-medium text-neutral-900 focus:outline-none"
                  >
                    <option value="start_date">Por fecha inicio</option>
                    <option value="order_number">Por nº pedido</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </header>

        {toastMessage && (
          <div className="fixed bottom-4 right-4 z-50 bg-neutral-900 text-white px-4 py-2.5 rounded-lg shadow-lg text-xs sm:text-sm flex items-center gap-2 border border-neutral-700">
            <IconCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 py-5 max-w-7xl w-full mx-auto">
          {isAdmin &&
            activePage === 'board' &&
            (elenaAlerts.readyCancellations > 0 || elenaAlerts.pendingRefundReview > 0) && (
              <div className="mb-4 bg-white border border-neutral-300 rounded-lg p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                  <IconAlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
                  <div>
                    <span className="font-semibold text-neutral-950">Aviso para Elena: </span>
                    <span className="text-neutral-700">
                      Tienes{' '}
                      <strong>
                        {elenaAlerts.readyCancellations}{' '}
                        {elenaAlerts.readyCancellations === 1
                          ? 'solicitud de cancelación lista'
                          : 'solicitudes de cancelación listas'}
                      </strong>{' '}
                      (plazo Fecha Fin + 2 días superado) y{' '}
                      <strong>
                        {elenaAlerts.pendingRefundReview}{' '}
                        {elenaAlerts.pendingRefundReview === 1 ? 'pedido en Uso Parcial' : 'pedidos en Uso Parcial'}
                      </strong>{' '}
                      pendientes de liquidación.
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {elenaAlerts.readyCancellations > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('cancellation_requested');
                        setSelectedOrderId(null);
                      }}
                      className="px-3 py-1.5 bg-neutral-900 text-white rounded-md text-xs font-medium hover:bg-neutral-800"
                    >
                      Revisar cancelaciones
                    </button>
                  )}
                  {elenaAlerts.pendingRefundReview > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('partial_use');
                        setSelectedOrderId(null);
                      }}
                      className="px-3 py-1.5 bg-white border border-neutral-300 text-neutral-900 rounded-md text-xs font-medium hover:bg-neutral-100"
                    >
                      Ver Uso Parcial
                    </button>
                  )}
                </div>
              </div>
            )}

          {activePage === 'board' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className={selectedOrder ? 'xl:col-span-5 space-y-3' : 'xl:col-span-12 space-y-3'}>
                {filteredOrders.length === 0 ? (
                  <div className="bg-white border border-neutral-200 rounded-lg p-8 text-center text-sm text-neutral-500">
                    No hay reservas en <strong>{activeStatusConfig.label}</strong> que coincidan con el filtro actual.
                  </div>
                ) : (
                  <div className={selectedOrder ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'}>
                    {filteredOrders.map((order) => {
                      const isSelected = selectedOrder?.id === order.id;
                      const statusObj = STATUS_CONFIG.find((s) => s.key === order.status);
                      const financials = order.frozen_refund || calculateOrderFinancials(order);
                      const cancelReady =
                        order.status === 'cancellation_requested' && isCancellationEligible(order, logicalDate);
                      const cancelWaiting =
                        order.status === 'cancellation_requested' && !isCancellationEligible(order, logicalDate);

                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrderId(order.id)}
                          className={`bg-white rounded-lg p-4 border cursor-pointer transition-all ${
                            isSelected
                              ? 'border-neutral-950 ring-2 ring-neutral-950/10 shadow-sm'
                              : 'border-neutral-200 hover:border-neutral-400 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-sm text-neutral-950">
                                  {order.order_number}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusObj?.badgeClass}`}
                                >
                                  {statusObj?.emoji} {statusObj?.label}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-neutral-800 mt-1">{order.client_name}</p>
                            </div>
                            <IconChevronRight className="w-4 h-4 text-neutral-400 shrink-0 mt-1" />
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 mt-2">
                            <span className="flex items-center gap-1">
                              <IconCalendar className="w-3.5 h-3.5" />
                              {formatDateES(order.start_date)} → {formatDateES(order.end_date)}
                            </span>
                            <span className="flex items-center gap-1 font-medium text-neutral-800">
                              <IconUsers className="w-3.5 h-3.5" />
                              {order.persons.length} {order.persons.length === 1 ? 'persona' : 'personas'}
                            </span>
                          </div>

                          {isAdmin && (
                            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-medium">
                              <span>👑 Reserva hecha: {order.created_at_real}</span>
                            </div>
                          )}

                          {cancelWaiting && (
                            <div className="mt-2 text-[11px] bg-neutral-100 border border-neutral-300 text-neutral-700 px-2.5 py-1 rounded flex items-center gap-1.5">
                              <IconClock className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                              <span>
                                En espera · Disponible a partir del{' '}
                                <strong>{formatDateES(getCancellationUnlockDate(order))}</strong>
                              </span>
                            </div>
                          )}
                          {cancelReady && (
                            <div className="mt-2 text-[11px] bg-orange-100 border border-orange-300 text-orange-950 px-2.5 py-1 rounded font-medium">
                              ✅ Plazo Fecha Fin + 2 días superado · Lista para revisión
                            </div>
                          )}

                          <div className="mt-3 pt-2.5 border-t border-neutral-100 space-y-1">
                            {order.persons.slice(0, 3).map((p) => (
                              <div key={p.id} className="flex items-center justify-between text-xs text-neutral-700">
                                <span className="truncate pr-2">
                                  <strong className="text-neutral-950">{p.person_identifier}:</strong>{' '}
                                  {p.equipment_type}
                                  {p.has_helmet ? ' + Casco' : ''}
                                  {p.has_locker ? ' + Guardaesquís' : ''}
                                </span>
                                <span className="text-[11px] font-medium text-neutral-500 shrink-0">
                                  {p.days_used}/{p.days_reserved}d
                                </span>
                              </div>
                            ))}
                            {order.persons.length > 3 && (
                              <p className="text-[11px] text-neutral-500 font-medium">
                                + {order.persons.length - 3} personas más (P4–P{order.persons.length})...
                              </p>
                            )}
                          </div>

                          {isAdmin && (
                            <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                              <span className="text-neutral-500">
                                Pagado:{' '}
                                <strong className="text-neutral-900">{formatCents(financials.totalPaidCents)}</strong>
                              </span>
                              {financials.totalRefundCents > 0 && (
                                <span className="font-semibold text-rose-800">
                                  Devolución: {formatCents(financials.totalRefundCents)}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedOrder && (
                <div className="xl:col-span-7 bg-white border border-neutral-300 rounded-lg shadow-xs overflow-hidden">
                  {(() => {
                    const locked = isOrderLocked(selectedOrder);
                    const financials = selectedOrder.frozen_refund || calculateOrderFinancials(selectedOrder);
                    const statusObj = STATUS_CONFIG.find((s) => s.key === selectedOrder.status);
                    const canApproveRefund =
                      isAdmin &&
                      selectedOrder.status !== 'refunded' &&
                      (selectedOrder.status !== 'cancellation_requested' ||
                        isCancellationEligible(selectedOrder, logicalDate));

                    return (
                      <div>
                        <div className="p-4 border-b border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-neutral-950">
                                Pedido {selectedOrder.order_number} — {selectedOrder.client_name}
                              </h3>
                              <span
                                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusObj?.badgeClass}`}
                              >
                                {statusObj?.emoji} {statusObj?.label}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-600 mt-1">
                              Fechas: <strong>{formatDateES(selectedOrder.start_date)}</strong> al{' '}
                              <strong>{formatDateES(selectedOrder.end_date)}</strong> ·{' '}
                              <strong>{selectedOrder.persons.length}</strong>{' '}
                              {selectedOrder.persons.length === 1 ? 'persona' : 'personas'}
                              {isAdmin && selectedOrder.created_at_real && (
                                <span className="ml-2 px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-950 font-medium">
                                  👑 Reserva hecha: {selectedOrder.created_at_real}
                                </span>
                              )}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(null)}
                            className="p-1.5 rounded-md border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                            aria-label="Cerrar ficha"
                          >
                            <IconX className="w-4 h-4" />
                          </button>
                        </div>

                        {selectedOrder.status === 'refunded' && (
                          <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-950">
                            <span className="flex items-center gap-1.5 font-medium">
                              <IconLock className="w-3.5 h-3.5 text-rose-800 shrink-0" />
                              {locked
                                ? '🔒 Solo lectura · Reembolsado (pedido protegido)'
                                : '🔓 Desbloqueado temporalmente por Elena (excepción auditada)'}
                            </span>

                            {isAdmin && locked && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPasswordModalTarget({ orderId: selectedOrder.id, actionType: 'unlock' });
                                  setPasswordInput('');
                                  setPasswordError('');
                                }}
                                className="px-2.5 py-1 bg-rose-900 text-white rounded text-xs font-semibold hover:bg-rose-800 flex items-center gap-1"
                              >
                                <IconUnlock className="w-3.5 h-3.5" /> Desbloquear con contraseña de Elena
                              </button>
                            )}
                          </div>
                        )}

                        {!locked && (
                          <div className="px-4 py-3 border-b border-neutral-200 bg-white space-y-2">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              Acciones rápidas del pedido
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeliverAll100(selectedOrder)}
                                className="px-2.5 py-1 border border-emerald-300 bg-emerald-50 text-emerald-900 rounded text-xs font-medium hover:bg-emerald-100"
                              >
                                🟢 Entregar 100%
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRestoreMax(selectedOrder)}
                                className="px-2.5 py-1 border border-neutral-300 bg-neutral-50 text-neutral-900 rounded text-xs font-medium hover:bg-neutral-100"
                              >
                                🔄 Restaurar al Máx.
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUsed1DayPostponeRest(selectedOrder)}
                                className="px-2.5 py-1 border border-blue-300 bg-blue-50 text-blue-900 rounded text-xs font-medium hover:bg-blue-100"
                              >
                                ⚡ Usó 1 día y aplaza resto
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleChangeStatus(
                                    selectedOrder,
                                    'no_show',
                                    'Marcado como No-Show desde acciones rápidas.'
                                  )
                                }
                                className="px-2.5 py-1 border border-neutral-300 bg-neutral-100 text-neutral-800 rounded text-xs font-medium hover:bg-neutral-200"
                              >
                                👻 No-Show
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleChangeStatus(
                                    selectedOrder,
                                    'cancellation_requested',
                                    'Solicitud de cancelación registrada desde acciones rápidas.'
                                  )
                                }
                                className="px-2.5 py-1 border border-orange-300 bg-orange-50 text-orange-900 rounded text-xs font-medium hover:bg-orange-100"
                              >
                                🟠 Solicitar Cancelación
                              </button>
                            </div>
                          </div>
                        )}

                        {!locked && selectedOrder.persons.length > 1 && (
                          <div className="px-4 py-2.5 border-b border-neutral-200 bg-neutral-50/70 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              Aplicar a todo el grupo ({selectedOrder.persons.length} personas)
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  applyGroupPreset(selectedOrder, {
                                    type: 'all_max',
                                    label: 'Todos al máximo contratado',
                                  })
                                }
                                className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-xs font-medium hover:bg-neutral-100"
                              >
                                Todos al máx.
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  applyGroupPreset(selectedOrder, {
                                    type: 'all_1',
                                    label: 'Todos 1 día usado',
                                  })
                                }
                                className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-xs font-medium hover:bg-neutral-100"
                              >
                                Todos 1 día
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  applyGroupPreset(selectedOrder, {
                                    type: 'all_0',
                                    label: 'Todos 0 días usados',
                                  })
                                }
                                className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-xs font-medium hover:bg-neutral-100"
                              >
                                Todos 0 días
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="p-4 space-y-3 max-h-[520px] overflow-y-auto">
                          {selectedOrder.persons.map((person) => {
                            const pFin = calculatePersonFinancials(person);
                            return (
                              <div
                                key={person.id}
                                className="border border-neutral-200 rounded-lg p-3 bg-neutral-50/50 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2 py-0.5 rounded bg-neutral-950 text-white text-xs font-bold">
                                      {person.person_identifier}
                                    </span>
                                    <span className="text-xs font-semibold px-2 py-0.5 bg-white border border-neutral-300 rounded text-neutral-800">
                                      {person.gamma}
                                    </span>
                                    <span className="text-xs sm:text-sm font-semibold text-neutral-950">
                                      {person.equipment_type}
                                    </span>
                                  </div>

                                  {isAdmin && (
                                    <div className="text-xs text-neutral-600">
                                      Pagado: <strong>{formatCents(pFin.paidCents)}</strong> · Usado:{' '}
                                      <strong>{formatCents(pFin.consumedCents)}</strong>
                                      {pFin.refundCents > 0 && (
                                        <span className="ml-2 text-rose-800 font-semibold">
                                          (Dev: {formatCents(pFin.refundCents)})
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                  <div>
                                    <label className="block text-[11px] text-neutral-500 mb-0.5">Reservados</label>
                                    <input
                                      type="number"
                                      disabled
                                      value={person.days_reserved}
                                      className="w-full px-2 py-1 bg-neutral-100 border border-neutral-200 rounded font-medium text-neutral-700"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] text-neutral-500 mb-0.5">Utilizados</label>
                                    <input
                                      type="number"
                                      min={0}
                                      max={person.days_reserved}
                                      disabled={locked}
                                      value={person.days_used}
                                      onChange={(e) =>
                                        updatePersonField(selectedOrder, person.id, 'days_used', e.target.value)
                                      }
                                      className="w-full px-2 py-1 bg-white border border-neutral-300 rounded font-semibold text-neutral-950 focus:outline-none focus:border-neutral-900 disabled:opacity-60"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] text-neutral-500 mb-0.5">Aplazados</label>
                                    <input
                                      type="number"
                                      min={0}
                                      max={Math.max(0, person.days_reserved - person.days_used)}
                                      disabled={locked}
                                      value={person.days_postponed}
                                      onChange={(e) =>
                                        updatePersonField(selectedOrder, person.id, 'days_postponed', e.target.value)
                                      }
                                      className="w-full px-2 py-1 bg-white border border-neutral-300 rounded font-semibold text-neutral-950 focus:outline-none focus:border-neutral-900 disabled:opacity-60"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] text-neutral-500 mb-0.5">Sin usar</label>
                                    <div className="px-2 py-1 bg-neutral-100 border border-neutral-200 rounded font-medium text-neutral-700">
                                      {pFin.daysNotUsed} días
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      disabled={locked}
                                      checked={person.has_helmet}
                                      onChange={(e) =>
                                        updatePersonField(selectedOrder, person.id, 'has_helmet', e.target.checked)
                                      }
                                      className="rounded border-neutral-400"
                                    />
                                    <span className="font-medium text-neutral-800">Casco</span>
                                  </label>

                                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      disabled={locked}
                                      checked={person.has_locker}
                                      onChange={(e) =>
                                        updatePersonField(selectedOrder, person.id, 'has_locker', e.target.checked)
                                      }
                                      className="rounded border-neutral-400"
                                    />
                                    <span className="font-medium text-neutral-800">Guardaesquís</span>
                                  </label>
                                </div>

                                {person.has_locker && (
                                  <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-2.5 py-1">
                                    Guardaesquís activado: tarifa pendiente de configurar en el sistema.
                                  </p>
                                )}

                                <div>
                                  <label className="block text-[11px] text-neutral-500 mb-0.5">
                                    Notas individuales ({person.person_identifier})
                                  </label>
                                  <input
                                    type="text"
                                    disabled={locked}
                                    value={person.individual_notes || ''}
                                    onChange={(e) =>
                                      updatePersonField(
                                        selectedOrder,
                                        person.id,
                                        'individual_notes',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Talla botas, longitud esquís, observaciones..."
                                    className="w-full px-2.5 py-1.5 bg-white border border-neutral-300 rounded text-xs text-neutral-900 focus:outline-none focus:border-neutral-900 disabled:opacity-60"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="px-4 py-3 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
                          {isAdmin ? (
                            <div className="text-xs space-y-0.5">
                              <p className="text-neutral-700">
                                Total pagado: <strong>{formatCents(financials.totalPaidCents)}</strong> · Consumido:{' '}
                                <strong>{formatCents(financials.totalConsumedCents)}</strong>
                              </p>
                              <p className="text-rose-800 font-semibold">
                                Devolución calculada: {formatCents(financials.totalRefundCents)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-neutral-500">
                              Gestión operativa de mostrador activa.
                            </span>
                          )}

                          <div className="flex items-center gap-2">
                            {isAdmin && selectedOrder.status === 'refunded' && (
                              <button
                                type="button"
                                onClick={() => setPrintPreviewOrder(selectedOrder)}
                                className="px-3 py-1.5 bg-white border border-neutral-300 rounded-md text-xs font-medium hover:bg-neutral-100 flex items-center gap-1.5"
                              >
                                <IconPrinter className="w-3.5 h-3.5" /> Comprobante
                              </button>
                            )}

                            {canApproveRefund && (
                              <button
                                type="button"
                                onClick={() => setRefundModalOrder(selectedOrder)}
                                className="px-3.5 py-1.5 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5"
                              >
                                <IconEuro className="w-3.5 h-3.5" /> Calcular y revisar devolución
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {activePage === 'season' && isAdmin && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">Progreso de Temporada</h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Vista consolidada de actividad y balance económico ({isSimulation ? 'Simulación' : 'Datos reales'}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5"
                >
                  <IconFileSpreadsheet className="w-4 h-4" /> Exportar CSV
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-neutral-200 rounded-lg p-4">
                  <span className="text-xs text-neutral-500 block">Total pedidos</span>
                  <strong className="text-xl font-bold">{seasonStats.totalOrders}</strong>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-4">
                  <span className="text-xs text-neutral-500 block">Entregados</span>
                  <strong className="text-xl font-bold text-emerald-800">{seasonStats.delivered}</strong>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-4">
                  <span className="text-xs text-neutral-500 block">Pendientes</span>
                  <strong className="text-xl font-bold text-amber-800">{seasonStats.pending}</strong>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-4">
                  <span className="text-xs text-neutral-500 block">Incidencias activas</span>
                  <strong className="text-xl font-bold text-orange-800">{seasonStats.incidences}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="text-sm font-bold mb-4">Distribución Operativa por Estado</h3>
                  <div className="space-y-3">
                    {STATUS_CONFIG.map((st) => {
                      const count = countsByStatus[st.key] || 0;
                      const pct =
                        seasonStats.totalOrders > 0 ? Math.round((count / seasonStats.totalOrders) * 100) : 0;
                      return (
                        <div key={st.key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-medium">
                              {st.emoji} {st.label}
                            </span>
                            <span className="font-bold">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                            <div className="h-full bg-neutral-900 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold mb-4">Resumen Económico de Temporada</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <span className="text-neutral-600">Importe total gestionado (cobrado)</span>
                        <strong className="text-base">{formatCents(seasonStats.totalPaid)}</strong>
                      </div>
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <span className="text-neutral-600">Importe ya devuelto (Dinero Devuelto)</span>
                        <strong className="text-base text-rose-800">{formatCents(seasonStats.totalRefunded)}</strong>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="font-semibold text-neutral-900">Ingreso neto consolidado</span>
                        <strong className="text-lg text-emerald-900">
                          {formatCents(seasonStats.totalPaid - seasonStats.totalRefunded)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-500 mt-4">
                    Todos los importes se calculan en céntimos enteros sobre los acumulados de 1 a 7 días del
                    Tarifario Oficial.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activePage === 'employees' && canManageUsers && (
            <div className="max-w-3xl space-y-5">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Gestión de Empleados de Mostrador</h2>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Formato obligatorio de código: <code>S</code> seguido de 2 a 4 dígitos (
                  <code>^S\d&#123;2,4&#125;$</code>). Cada empleado tiene contraseña propia, pero{' '}
                  <strong>no existe recuperación</strong> de contraseña ni de código.
                </p>
              </div>

              <form
                onSubmit={handleAddEmployee}
                className="bg-white border border-neutral-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">Nombre visible</label>
                  <input
                    type="text"
                    value={newEmpName}
                    onChange={(e) => setNewEmpName(e.target.value)}
                    placeholder="Ej. Laura"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">Código (S + 2–4 dígitos)</label>
                  <input
                    type="text"
                    value={newEmpCode}
                    onChange={(e) => setNewEmpCode(e.target.value)}
                    placeholder="Ej. S1002"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm uppercase focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">Contraseña inicial</label>
                  <input
                    type="password"
                    value={newEmpPassword}
                    onChange={(e) => setNewEmpPassword(e.target.value)}
                    placeholder="Mín. 6 caracteres"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-white rounded-md text-sm font-medium hover:bg-neutral-800 flex items-center justify-center gap-1.5"
                >
                  <IconUserCheck className="w-4 h-4" /> Alta de Empleado
                </button>
                {newEmpError && <p className="sm:col-span-4 text-xs text-rose-700 font-medium">{newEmpError}</p>}
              </form>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-xs text-neutral-600">
                    <tr>
                      <th className="py-2.5 px-4">Código</th>
                      <th className="py-2.5 px-4">Empleado</th>
                      <th className="py-2.5 px-4">Contraseña</th>
                      <th className="py-2.5 px-4">Alta</th>
                      <th className="py-2.5 px-4">Permisos y Recuperación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {employees.map((emp) => (
                      <tr key={emp.id}>
                        <td className="py-2.5 px-4 font-mono font-bold">{emp.code}</td>
                        <td className="py-2.5 px-4 font-medium">{emp.name}</td>
                        <td className="py-2.5 px-4 font-mono text-xs text-neutral-600">
                          •••••••• (no recuperable)
                        </td>
                        <td className="py-2.5 px-4 text-xs text-neutral-500">{emp.createdAt}</td>
                        <td className="py-2.5 px-4 text-xs text-neutral-600">
                          Mostrador · Sin acceso a facturación · Sin recuperación
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activePage === 'profile' && (
            <div className="max-w-2xl space-y-5">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Configuración de Cuenta</h2>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Puedes modificar tu nombre visible y tu contraseña. Tu identificador y rol no se pueden alterar.
                </p>
              </div>

              <form
                onSubmit={handleUpdateProfile}
                className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4 text-xs sm:text-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-xs">
                  <div>
                    <span className="text-neutral-500 block">Rol (inmutable)</span>
                    <strong className="text-neutral-950">
                      {isAdmin
                        ? 'Admin (Elena)'
                        : isSubAdmin
                        ? 'Sub-administrador (solo gestión de usuarios)'
                        : 'Empleado de mostrador'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">
                      {isAdmin ? 'Correo registrado (inmutable)' : 'Código de acceso (inmutable)'}
                    </span>
                    <strong className="font-mono text-neutral-950">
                      {isAdmin ? currentUser.email : currentUser.code}
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1">Nombre visible</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div className="pt-2 border-t border-neutral-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Cambiar contraseña</span>
                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => setShowNoRecoveryNotice(true)}
                        className="text-xs text-rose-800 underline hover:text-rose-950"
                      >
                        ¿Olvidaste tu contraseña o código?
                      </button>
                    )}
                  </div>

                  {showNoRecoveryNotice && !isAdmin && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-950">
                      <strong>Recuperación no permitida:</strong> Las cuentas con código de acceso disponen de
                      contraseña, pero no tienen recuperación ni por autoservicio ni por intervención de Elena.
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-neutral-600 mb-1">Contraseña actual</label>
                    <input
                      type="password"
                      value={currentPasswordInput}
                      onChange={(e) => setCurrentPasswordInput(e.target.value)}
                      placeholder="Introduce tu contraseña actual"
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-neutral-600 mb-1">Nueva contraseña</label>
                      <input
                        type="password"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-600 mb-1">Confirmar nueva contraseña</label>
                      <input
                        type="password"
                        value={confirmNewPasswordInput}
                        onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                        placeholder="Repite la nueva contraseña"
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {profileError && <p className="text-xs text-rose-700 font-medium">{profileError}</p>}
                {profileMessage && <p className="text-xs text-emerald-800 font-medium">{profileMessage}</p>}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-neutral-950 text-white rounded-md text-xs sm:text-sm font-semibold hover:bg-neutral-800"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>

        {showPricingModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-neutral-300 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl">
              <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">💶 Tarifario Oficial SnowDesk (Acumulados de 1 a 7 días)</h3>
                  <p className="text-xs text-neutral-500">
                    Los cálculos económicos se realizan siempre por persona y concepto usando estos acumulados.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPricingModal(false)}
                  className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600"
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 overflow-auto">
                <table className="w-full text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-neutral-100 border-b border-neutral-300 text-neutral-900">
                      <th className="py-2 px-3 text-left font-bold">Categoría / Material</th>
                      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                        <th key={d} className="py-2 px-2.5 text-right font-bold">
                          {d} {d === 1 ? 'día' : 'días'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {Object.entries(PRICING_TABLE).map(([cat, prices]) => (
                      <tr key={cat} className="hover:bg-neutral-50">
                        <td className="py-2 px-3 font-medium text-neutral-900">{cat}</td>
                        {prices.map((cents, idx) => (
                          <td key={idx} className="py-2 px-2.5 text-right font-mono text-neutral-800">
                            {(cents / 100).toFixed(2)} €
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr className="bg-neutral-50 font-medium">
                      <td className="py-2 px-3 text-neutral-900">Casco (extra)</td>
                      {HELMET_PRICES_CENTS.map((cents, idx) => (
                        <td key={idx} className="py-2 px-2.5 text-right font-mono text-neutral-800">
                          {(cents / 100).toFixed(2)} €
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-amber-50/70">
                      <td className="py-2.5 px-3 font-medium text-amber-950">Guardaesquís (extra)</td>
                      <td colSpan={7} className="py-2.5 px-3 text-xs text-amber-900 font-medium">
                        Tarifa pendiente de configurar en el sistema (no se calcula devolución automática).
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {refundModalOrder && isAdmin && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-neutral-300 rounded-xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-xl">
              <div className="p-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
                <div>
                  <h3 className="text-base font-bold">
                    Resumen de Devolución — Pedido {refundModalOrder.order_number}
                  </h3>
                  <p className="text-xs text-neutral-600">
                    Titular: {refundModalOrder.client_name} · Fechas: {formatDateES(refundModalOrder.start_date)} al{' '}
                    {formatDateES(refundModalOrder.end_date)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRefundModalOrder(null)}
                  className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600"
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const summary = calculateOrderFinancials(refundModalOrder);
                return (
                  <>
                    <div className="p-4 overflow-auto space-y-4">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-neutral-100 border-b border-neutral-300">
                            <th className="py-2 px-2.5 text-left">Pers.</th>
                            <th className="py-2 px-2.5 text-left">Material y Extras</th>
                            <th className="py-2 px-2.5 text-center">Situación</th>
                            <th className="py-2 px-2.5 text-center">Contratado</th>
                            <th className="py-2 px-2.5 text-center">Utilizado</th>
                            <th className="py-2 px-2.5 text-right">Pagado</th>
                            <th className="py-2 px-2.5 text-right">Consumido</th>
                            <th className="py-2 px-2.5 text-right font-bold">Devolución</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {summary.lines.map((line) => (
                            <tr key={line.id}>
                              <td className="py-2 px-2.5 font-bold">{line.person_identifier}</td>
                              <td className="py-2 px-2.5">
                                {line.equipment_type}
                                {line.has_helmet ? ' + Casco' : ''}
                                {line.has_locker ? ' + Guardaesquís (tarifa pend.)' : ''}
                              </td>
                              <td className="py-2 px-2.5 text-center">
                                <span className="px-2 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-[11px]">
                                  {line.usageType}
                                </span>
                              </td>
                              <td className="py-2 px-2.5 text-center">{line.days_reserved} d</td>
                              <td className="py-2 px-2.5 text-center">{line.days_used} d</td>
                              <td className="py-2 px-2.5 text-right font-mono">{formatCents(line.paidCents)}</td>
                              <td className="py-2 px-2.5 text-right font-mono">{formatCents(line.consumedCents)}</td>
                              <td className="py-2 px-2.5 text-right font-mono font-bold text-rose-800">
                                {formatCents(line.refundCents)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {summary.hasLockerPending && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-xs text-amber-950">
                          ⚠️ Nota: Este pedido incluye Guardaesquís cuya tarifa está pendiente de configurar y no se
                          incluye en el cálculo automático.
                        </div>
                      )}

                      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1 text-xs">
                          <p>
                            Total pagado por días reservados: <strong>{formatCents(summary.totalPaidCents)}</strong>
                          </p>
                          <p>
                            Total tarifa oficial por días realmente utilizados:{' '}
                            <strong>{formatCents(summary.totalConsumedCents)}</strong>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-neutral-500 block">Importe total a devolver</span>
                          <span className="text-2xl font-bold text-rose-800">
                            {formatCents(summary.totalRefundCents)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setRefundModalOrder(null)}
                        className="px-4 py-2 bg-white border border-neutral-300 rounded-md text-xs font-medium hover:bg-neutral-100"
                      >
                        Volver
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPrintPreviewOrder(refundModalOrder)}
                          className="px-4 py-2 bg-white border border-neutral-300 rounded-md text-xs font-medium hover:bg-neutral-100 flex items-center gap-1.5"
                        >
                          <IconPrinter className="w-4 h-4" /> Imprimir comprobante
                        </button>

                        <button
                          type="button"
                          onClick={() => handleConfirmRefund(refundModalOrder)}
                          className="px-4 py-2 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5"
                        >
                          <IconShieldCheck className="w-4 h-4" /> Confirmar devolución y bloquear pedido
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {printPreviewOrder && isAdmin && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white border border-neutral-400 rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between border-b border-neutral-300 pb-4">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">SNOWDESK — COMPROBANTE DE DEVOLUCIÓN</h3>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Documento de liquidación de alquiler · Fecha de emisión: {formatDateES(logicalDate)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrintPreviewOrder(null)}
                  className="p-1 text-neutral-500 hover:text-black print:hidden"
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const data = printPreviewOrder.frozen_refund || calculateOrderFinancials(printPreviewOrder);
                return (
                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-3 bg-neutral-50 p-3 rounded border border-neutral-200">
                      <div>
                        <span className="text-neutral-500 block">Nº de Reserva</span>
                        <strong className="text-sm">{printPreviewOrder.order_number}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Cliente Titular</span>
                        <strong className="text-sm">{printPreviewOrder.client_name}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Periodo Contratado</span>
                        <strong>
                          {formatDateES(printPreviewOrder.start_date)} al {formatDateES(printPreviewOrder.end_date)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Autorizado por</span>
                        <strong>{currentUser.name} (Administración)</strong>
                      </div>
                    </div>

                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-300 text-left">
                          <th className="py-1.5">Pers.</th>
                          <th className="py-1.5">Concepto</th>
                          <th className="py-1.5 text-center">Días Res./Usad.</th>
                          <th className="py-1.5 text-right">Pagado</th>
                          <th className="py-1.5 text-right">Consumido</th>
                          <th className="py-1.5 text-right">Devolución</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {data.lines.map((l) => (
                          <tr key={l.id}>
                            <td className="py-1.5 font-bold">{l.person_identifier}</td>
                            <td className="py-1.5">
                              {l.equipment_type}
                              {l.has_helmet ? ' + Casco' : ''}
                            </td>
                            <td className="py-1.5 text-center">
                              {l.days_reserved}d / {l.days_used}d
                            </td>
                            <td className="py-1.5 text-right font-mono">{formatCents(l.paidCents)}</td>
                            <td className="py-1.5 text-right font-mono">{formatCents(l.consumedCents)}</td>
                            <td className="py-1.5 text-right font-mono font-bold">{formatCents(l.refundCents)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="border-t border-neutral-300 pt-3 flex justify-between items-center text-sm font-bold">
                      <span>IMPORTE TOTAL REEMBOLSADO:</span>
                      <span className="text-lg">{formatCents(data.totalRefundCents)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => setPrintPreviewOrder(null)}
                  className="px-4 py-2 border border-neutral-300 rounded text-xs font-medium hover:bg-neutral-100"
                >
                  Cerrar vista previa
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-neutral-950 text-white rounded text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5"
                >
                  <IconPrinter className="w-4 h-4" /> Imprimir ahora
                </button>
              </div>
            </div>
          </div>
        )}

        {passwordModalTarget && isAdmin && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleVerifyAdminPassword}
              className="bg-white border border-neutral-300 rounded-xl max-w-md w-full p-5 shadow-xl space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <IconLock className="w-5 h-5 text-rose-800" />
                  <h3 className="text-base font-bold">Confirmación de Seguridad — Elena</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPasswordModalTarget(null)}
                  className="p-1 text-neutral-500 hover:text-black"
                >
                  <IconX className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-neutral-700 leading-relaxed">
                Este pedido se encuentra cerrado en <strong>Dinero Devuelto</strong>. Introduce tu contraseña actual
                de administración para desbloquearlo excepcionalmente. Esta acción quedará registrada en auditoría.
              </p>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">Contraseña de Elena</label>
                <input
                  type="password"
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Introduce tu contraseña..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:border-neutral-900"
                />
                {passwordError && <p className="text-xs text-rose-700 font-medium mt-1">{passwordError}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalTarget(null)}
                  className="px-3.5 py-2 border border-neutral-300 rounded-md text-xs font-medium hover:bg-neutral-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800"
                >
                  Confirmar y Desbloquear
                </button>
              </div>
            </form>
          </div>
        )}

        {showNewSimOrderModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateSimulatedOrder}
              className="bg-white border border-neutral-300 rounded-xl max-w-lg w-full p-5 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-base font-bold">🧪 Simular Entrada de Reserva</h3>
                <button
                  type="button"
                  onClick={() => setShowNewSimOrderModal(false)}
                  className="p-1 text-neutral-500 hover:text-black"
                >
                  <IconX className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-neutral-700 mb-1">Nombre del titular</label>
                  <input
                    type="text"
                    required
                    value={simClientName}
                    onChange={(e) => setSimClientName(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Fecha inicio</label>
                  <input
                    type="date"
                    required
                    value={simStartDate}
                    onChange={(e) => setSimStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Días reservados (1–7)</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={simDays}
                    onChange={(e) => setSimDays(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Nº de personas (P1..P20)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={simPersonsCount}
                    onChange={(e) => setSimPersonsCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Material base</label>
                  <select
                    value={simEquipment}
                    onChange={(e) => setSimEquipment(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white"
                  >
                    {EQUIPMENT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simHasHelmet}
                    onChange={(e) => setSimHasHelmet(e.target.checked)}
                  />
                  <span>Incluir Casco</span>
                </label>

                <label className="flex items-center gap-2 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simHasLocker}
                    onChange={(e) => setSimHasLocker(e.target.checked)}
                  />
                  <span>Incluir Guardaesquís</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowNewSimOrderModal(false)}
                  className="px-3.5 py-2 border border-neutral-300 rounded-md text-xs font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800"
                >
                  Crear pedido pendiente
                </button>
              </div>
            </form>
          </div>
        )}

        {confirmDialog && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-neutral-300 rounded-xl max-w-md w-full p-5 shadow-xl space-y-4">
              <h3 className="text-base font-bold">{confirmDialog.title}</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">{confirmDialog.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-3.5 py-2 border border-neutral-300 rounded-md text-xs font-medium hover:bg-neutral-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  onClick={confirmDialog.onConfirm}
                  className="px-4 py-2 bg-neutral-950 text-white rounded-md text-xs font-semibold hover:bg-neutral-800"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}