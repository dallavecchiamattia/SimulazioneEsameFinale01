import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { CourseAssignment, Paginated } from '../../entities';
import { ConfirmService } from '../../services/confirm.service';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { CourseService } from '../../services/course.service';
import { UserService } from '../../services/user.service';
import { AssignmentFilterComponent, AssignmentFilterEvent, ASSIGNMENT_FILTER_KEYS } from '../../components/assignment-filter/assignment-filter.component';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { canChange } from '../../utils/assignment-utils';
import { injectUrlFilters } from '../../utils/url-filters';

// Area referente: tutte le assegnazioni, filtri combinabili sincronizzati con l'URL.
@Component({
  selector: 'app-assignments',
  imports: [DatePipe, RouterLink, AssignmentFilterComponent, LoadStateComponent, PaginationComponent, StatusBadgeComponent],
  templateUrl: './assignments.component.html',
  styleUrl: './assignments.component.css',
})
export class AssignmentsComponent {
  private assignmentSrv = inject(CourseAssignmentService);
  private courseSrv = inject(CourseService);
  private userSrv = inject(UserService);
  private confirmSrv = inject(ConfirmService);
  private router = inject(Router);

  private url = injectUrlFilters(ASSIGNMENT_FILTER_KEYS);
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
      switchMap(({ filters, page }) => this.assignmentSrv.find({ ...filters, page }).pipe(
        tap(() => this.loading.set(false)),
        catchError(err => {
          this.errorMessage.set(getApiErrorMessage(err));
          this.loading.set(false);
          return of(null);
        })
      ))
    ),
    { initialValue: null as Paginated<CourseAssignment> | null }
  );

  // Opzioni delle select dei filtri.
  private courses$ = this.courseSrv.find({ limit: 100 }).pipe(catchError(() => of(null)));
  courses = toSignal(this.courses$.pipe(map(res => res?.data ?? [])), { initialValue: [] });
  categories = computed(() => [...new Set(this.courses().map(c => c.category))].sort((a, b) => a.localeCompare(b, 'it')));
  employees = toSignal(
    this.userSrv.find({ limit: 100 }).pipe(map(res => res.data), catchError(() => of([]))),
    { initialValue: [] }
  );

  protected canChange = canChange;

  setFilters(event: AssignmentFilterEvent) {
    this.successMessage.set(null);
    this.actionError.set(null);
    this.url.setFilters(event);
  }

  setPage(page: number) {
    this.url.setPage(page);
  }

  open(a: CourseAssignment) {
    this.router.navigate(['/assegnazioni', a.id]);
  }

  retry() {
    this.reload.update(value => value + 1);
  }

  async cancel(a: CourseAssignment) {
    this.actionError.set(null);
    this.successMessage.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Annulla assegnazione',
      message: `Vuoi annullare l'assegnazione di «${a.courseTitleSnapshot}» a ${a.employeeFullName}?`,
      confirmLabel: 'Annulla assegnazione',
      danger: true
    });
    if (!ok) return;
    this.assignmentSrv.cancel(a.id).subscribe({
      next: () => {
        this.successMessage.set('Assegnazione annullata.');
        this.retry();
      },
      error: err => this.actionError.set(getApiErrorMessage(err))
    });
  }

  async remove(a: CourseAssignment) {
    this.actionError.set(null);
    this.successMessage.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Elimina assegnazione',
      message: `Vuoi eliminare definitivamente l'assegnazione di «${a.courseTitleSnapshot}» a ${a.employeeFullName}?`,
      confirmLabel: 'Elimina',
      danger: true
    });
    if (!ok) return;
    this.assignmentSrv.remove(a.id).subscribe({
      next: () => {
        this.successMessage.set('Assegnazione eliminata.');
        this.retry();
      },
      error: err => this.actionError.set(getApiErrorMessage(err))
    });
  }
}
