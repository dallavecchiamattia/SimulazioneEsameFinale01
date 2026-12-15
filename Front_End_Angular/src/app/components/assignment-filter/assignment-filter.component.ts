import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ASSIGNMENT_STATUSES, Course, Employee } from '../../entities';

export const ASSIGNMENT_FILTER_KEYS = [
  'employeeId', 'courseId', 'categoria', 'status',
  'assignedFrom', 'assignedTo', 'dueFrom', 'dueTo', 'search'
] as const;

export type AssignmentFilterEvent = Record<typeof ASSIGNMENT_FILTER_KEYS[number], string | null>;

// Filtri combinabili delle assegnazioni. Con `employees` e `courses` valorizzati
// (area referente) mostra anche dipendente, corso e date di assegnazione.
@Component({
  selector: 'app-assignment-filter',
  imports: [ReactiveFormsModule],
  templateUrl: './assignment-filter.component.html',
  styleUrl: './assignment-filter.component.css',
})
export class AssignmentFilterComponent {
  private fb = inject(FormBuilder);

  filters = input<Partial<AssignmentFilterEvent>>();
  categories = input<string[]>([]);
  employees = input<Employee[] | null>(null);
  courses = input<Course[] | null>(null);
  admin = input(false);

  filterChange = output<AssignmentFilterEvent>();

  protected statuses = ASSIGNMENT_STATUSES;

  filterForm = this.fb.group({
    employeeId: [''], courseId: [''], categoria: [''], status: [''],
    assignedFrom: [''], assignedTo: [''], dueFrom: [''], dueTo: [''], search: ['']
  });

  constructor() {
    effect(() => {
      const value = this.filters();
      if (value) {
        // null (filtro assente) -> stringa vuota, cioe' l'opzione "Tutti" delle select
        this.filterForm.patchValue(
          Object.fromEntries(Object.entries(value).map(([key, v]) => [key, v ?? ''])),
          { emitEvent: false });
      }
    });
  }

  applyFilters() {
    const raw = this.filterForm.getRawValue();
    const event = {} as AssignmentFilterEvent;
    for (const key of ASSIGNMENT_FILTER_KEYS) {
      event[key] = (raw[key] ?? '').trim() || null;
    }
    this.filterChange.emit(event);
  }

  resetFilters() {
    this.filterForm.reset();
    this.applyFilters();
  }
}
