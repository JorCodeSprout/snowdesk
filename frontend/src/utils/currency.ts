export function formatCentsToEuros(cents: number | null | undefined): string {
  const safeCents = typeof cents === 'number' && Number.isFinite(cents) ? cents : 0;
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(safeCents / 100);
}