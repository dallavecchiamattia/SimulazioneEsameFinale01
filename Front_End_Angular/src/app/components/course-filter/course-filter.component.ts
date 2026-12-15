import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

export const COURSE_FILTER_KEYS = ['search', 'categoria', 'active', 'mandatory'] as const;

export type CourseFilterEvent = Record<typeof COURSE_FILTER_KEYS[number], string | null>;

@Component({
  selector: 'app-course-filter',
  imports: [ReactiveFormsModule],
  templateUrl: './course-filter.component.html',
  styleUrl: './course-filter.component.css',
})
export class CourseFilterComponent {
  private fb = inject(FormBuilder);

  filters = input<Partial<CourseFilterEvent>>();
  categories = input<string[]>([]);

  filterChange = output<CourseFilterEvent>();

  filterForm = this.fb.group({ search: [''], categoria: [''], active: [''], mandatory: [''] });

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
    const event = {} as CourseFilterEvent;
    for (const key of COURSE_FILTER_KEYS) {
      event[key] = (raw[key] ?? '').trim() || null;
    }
    this.filterChange.emit(event);
  }

  resetFilters() {
    this.filterForm.reset();
    this.applyFilters();
  }
}
