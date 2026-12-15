import { CourseAssignment } from '../entities';
import { daysFromToday, DUE_SOON_DAYS } from './date-utils';

// L'assegnazione puo' ancora essere completata (non completata e non annullata).
export function canComplete(a: Pick<CourseAssignment, 'status'>): boolean {
  return a.status === 'Assegnato' || a.status === 'Scaduto';
}

// Modifica e annullamento: consentiti finche' l'assegnazione non e' completata o annullata.
export function canChange(a: Pick<CourseAssignment, 'status'>): boolean {
  return a.status === 'Assegnato' || a.status === 'Scaduto';
}

export type DueInfo = { label: string, level: 'danger' | 'warning' };

// Evidenzia le assegnazioni da completare in scadenza a breve o gia' oltre la scadenza.
export function dueInfo(a: Pick<CourseAssignment, 'status' | 'dueDate'>): DueInfo | null {
  if (a.status !== 'Assegnato' && a.status !== 'Scaduto') return null;
  const days = daysFromToday(a.dueDate);
  if (days < 0) {
    return { label: days === -1 ? 'scaduto ieri' : `scaduto da ${-days} giorni`, level: 'danger' };
  }
  if (days === 0) return { label: 'scade oggi', level: 'warning' };
  if (days <= DUE_SOON_DAYS) {
    return { label: days === 1 ? 'scade domani' : `scade tra ${days} giorni`, level: 'warning' };
  }
  return null;
}
