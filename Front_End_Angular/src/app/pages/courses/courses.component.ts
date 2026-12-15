import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Course, Paginated } from '../../entities';
import { ConfirmService } from '../../services/confirm.service';
import { CourseService } from '../../services/course.service';
import { CourseFilterComponent, CourseFilterEvent, COURSE_FILTER_KEYS } from '../../components/course-filter/course-filter.component';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { injectUrlFilters } from '../../utils/url-filters';

// Area referente: catalogo corsi paginato, filtri nell'URL, disattivazione ed eliminazione con conferma.
@Component({
  selector: 'app-courses',
  imports: [RouterLink, CourseFilterComponent, LoadStateComponent, PaginationComponent],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css',
})
export class CoursesComponent {
  private courseSrv = inject(CourseService);
  private confirmSrv = inject(ConfirmService);

  private url = injectUrlFilters(COURSE_FILTER_KEYS);
  protected filters = this.url.filters;

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  actionError = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  private reload = signal(0);

  private request = computed(() => ({ filters: this.filters(), page: this.url.page(), reload: this.reload() }));

  result = toSignal(
    toObservable(this.request).pipe(
      tap(() => {
        this.errorMessage.set(null);
        this.loading.set(true);
      }),
      switchMap(({ filters, page }) => this.courseSrv.find({
        search: filters.search,
        categoria: filters.categoria,
        active: filters.active === null ? null : filters.active === 'true',
        mandatory: filters.mandatory === null ? null : filters.mandatory === 'true',
        page
      }).pipe(
        tap(() => this.loading.set(false)),
        catchError(err => {
          this.errorMessage.set(getApiErrorMessage(err));
          this.loading.set(false);
          return of(null);
        })
      ))
    ),
    { initialValue: null as Paginated<Course> | null }
  );

  categories = toSignal(this.courseSrv.categories().pipe(catchError(() => of([] as string[]))), { initialValue: [] as string[] });

  setFilters(event: CourseFilterEvent) {
    this.successMessage.set(null);
    this.actionError.set(null);
    this.url.setFilters(event);
  }

  setPage(page: number) {
    this.url.setPage(page);
  }

  retry() {
    this.reload.update(value => value + 1);
  }

  async deactivate(course: Course) {
    this.actionError.set(null);
    this.successMessage.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Disattiva corso',
      message: `Vuoi disattivare «${course.title}»? Non potrà più essere proposto per nuove assegnazioni.`,
      confirmLabel: 'Disattiva',
      danger: true
    });
    if (!ok) return;
    this.courseSrv.deactivate(course.id).subscribe({
      next: () => {
        this.successMessage.set(`Corso «${course.title}» disattivato.`);
        this.retry();
      },
      error: err => this.actionError.set(getApiErrorMessage(err))
    });
  }

  async remove(course: Course) {
    this.actionError.set(null);
    this.successMessage.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Elimina corso',
      message: `Vuoi eliminare definitivamente «${course.title}»?`,
      confirmLabel: 'Elimina',
      danger: true
    });
    if (!ok) return;
    this.courseSrv.remove(course.id).subscribe({
      next: () => {
        this.successMessage.set(`Corso «${course.title}» eliminato.`);
        this.retry();
      },
      // Se il corso ha assegnazioni collegate il backend risponde 400: suggerisce la disattivazione.
      error: err => this.actionError.set(`${getApiErrorMessage(err)}${course.active ? ' Puoi usare "Disattiva" per non proporlo più.' : ''}`)
    });
  }
}
