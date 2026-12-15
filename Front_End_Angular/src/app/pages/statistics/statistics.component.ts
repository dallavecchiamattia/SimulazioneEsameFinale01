import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { AcademyStats } from '../../entities';
import { CourseService } from '../../services/course.service';
import { StatisticsService } from '../../services/statistics.service';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { currentMonthIso } from '../../utils/date-utils';
import { injectUrlFilters } from '../../utils/url-filters';

type StatsRow = { label: string, stats: AcademyStats, total: boolean };

// Area referente: statistiche per mese e categoria da GET /api/statistiche/academy.
// Con "Tutte" le categorie: una chiamata per categoria + una chiamata senza categoria (totale).
@Component({
  selector: 'app-statistics',
  imports: [ReactiveFormsModule, LoadStateComponent],
  templateUrl: './statistics.component.html',
  styleUrl: './statistics.component.css',
})
export class StatisticsComponent {
  private statsSrv = inject(StatisticsService);
  private courseSrv = inject(CourseService);
  private fb = inject(FormBuilder);

  private url = injectUrlFilters(['mese', 'categoria'] as const);

  protected mese = computed(() => this.url.filters().mese ?? currentMonthIso());
  protected categoria = computed(() => this.url.filters().categoria);

  filterForm = this.fb.group({
    mese: [this.mese(), Validators.required],
    categoria: [this.categoria() ?? '']
  });

  categories = toSignal(
    this.courseSrv.categories().pipe(catchError(() => of([] as string[]))),
    { initialValue: [] as string[] }
  );

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  private reload = signal(0);

  private request = computed(() => ({
    mese: this.mese(),
    categoria: this.categoria(),
    categories: this.categories(),
    reload: this.reload()
  }));

  rows = toSignal(
    toObservable(this.request).pipe(
      tap(() => {
        this.errorMessage.set(null);
        this.loading.set(true);
      }),
      switchMap(({ mese, categoria, categories }) => {
        const one = (cat: string | null) => this.statsSrv.academy({ mese, categoria: cat }).pipe(
          map(list => list[0] ?? { mese, categoria: cat, numeroAssegnazioni: 0, numeroCompletamenti: 0, percentualeCompletamento: 0 })
        );
        const calls: Record<string, Observable<AcademyStats>> = categoria
          ? { total: one(categoria) }
          : { total: one(null), ...Object.fromEntries(categories.map(c => [c, one(c)])) };
        return forkJoin(calls).pipe(
          map(res => {
            const rows: StatsRow[] = [];
            if (categoria) {
              rows.push({ label: categoria, stats: res['total'], total: false });
            } else {
              for (const cat of categories) {
                rows.push({ label: cat, stats: res[cat], total: false });
              }
              rows.push({ label: 'Totale', stats: res['total'], total: true });
            }
            return rows;
          }),
          tap(() => this.loading.set(false)),
          catchError(err => {
            this.errorMessage.set(getApiErrorMessage(err));
            this.loading.set(false);
            return of(null);
          })
        );
      })
    ),
    { initialValue: null as StatsRow[] | null }
  );

  empty = computed(() => {
    const rows = this.rows();
    return !!rows && rows.every(row => row.stats.numeroAssegnazioni === 0);
  });

  apply() {
    const { mese, categoria } = this.filterForm.getRawValue();
    this.url.setFilters({ mese: mese || currentMonthIso(), categoria: categoria || null });
  }

  retry() {
    this.reload.update(value => value + 1);
  }
}
