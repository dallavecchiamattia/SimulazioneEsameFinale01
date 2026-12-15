import { addDaysIso, todayIso } from './date-utils';
import { canChange, canComplete, dueInfo } from './assignment-utils';

describe('assignment-utils', () => {
  it('allows completing only open assignments', () => {
    expect(canComplete({ status: 'Assegnato' })).toBe(true);
    expect(canComplete({ status: 'Scaduto' })).toBe(true);
    expect(canComplete({ status: 'Completato' })).toBe(false);
    expect(canComplete({ status: 'Annullato' })).toBe(false);
  });

  it('does not allow changing closed assignments', () => {
    for (const status of ['Completato', 'Annullato'] as const) {
      expect(canChange({ status })).toBe(false);
    }
    expect(canChange({ status: 'Assegnato' })).toBe(true);
  });

  it('highlights assignments due soon or overdue', () => {
    const today = todayIso();
    expect(dueInfo({ status: 'Assegnato', dueDate: today })?.label).toBe('scade oggi');
    expect(dueInfo({ status: 'Assegnato', dueDate: addDaysIso(today, 3) })?.level).toBe('warning');
    expect(dueInfo({ status: 'Assegnato', dueDate: addDaysIso(today, -2) })?.level).toBe('danger');
    expect(dueInfo({ status: 'Assegnato', dueDate: addDaysIso(today, 30) })).toBeNull();
    expect(dueInfo({ status: 'Completato', dueDate: addDaysIso(today, -2) })).toBeNull();
  });
});
