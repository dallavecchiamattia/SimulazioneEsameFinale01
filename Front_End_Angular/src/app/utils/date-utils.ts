// Date "solo giorno" (YYYY-MM-DD) usate dal backend per assegnazioni e scadenze.
function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toIsoDate(new Date(y, m - 1, d + days));
}

export function currentMonthIso(): string {
  return todayIso().slice(0, 7);
}

// Giorni da oggi alla data (negativo se passata).
export function daysFromToday(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const [ty, tm, td] = todayIso().split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86_400_000);
}

export const DUE_SOON_DAYS = 7;
