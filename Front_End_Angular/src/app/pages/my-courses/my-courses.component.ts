import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { catchError, of, switchMap, tap } from 'rxjs';
import { CourseAssignment, Paginated } from '../../entities';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { CourseService } from '../../services/course.service';
import { AssignmentFilterComponent, AssignmentFilterEvent, ASSIGNMENT_FILTER_KEYS } from '../../components/assignment-filter/assignment-filter.component';
import { CompleteDialogComponent } from '../../components/complete-dialog/complete-dialog.component';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { canComplete, dueInfo } from '../../utils/assignment-utils';
import { injectUrlFilters } from '../../utils/url-filters';

const TABS = [
  { label: 'Tutti', status: null },
  { label: 'Da completare', status: 'Assegnato' },
  { label: 'Completati', status: 'Completato' },
  { label: 'Scaduti', status: 'Scaduto' }
];

// Area dipendente: elenco paginato delle proprie assegnazioni con filtri sincronizzati con l'URL.
@Component({
  selector: 'app-my-courses',
  imports: [DatePipe, AssignmentFilterComponent, LoadStateComponent, PaginationComponent, StatusBadgeComponent],
  templateUrl: './my-courses.component.html',
  styleUrl: './my-courses.component.css',
})
export class MyCoursesComponent {
  private assignmentSrv = inject(CourseAssignmentService);
  private courseSrv = inject(CourseService);
  private modal = inject(NgbModal);
  private router = inject(Router);

  private url = injectUrlFilters(ASSIGNMENT_FILTER_KEYS);
  protected filters = this.url.filters;
  protected tabs = TABS;

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  private reload = signal(0);

  private request = computed(() => ({ filters: this.filters(), page: this.url.page(), reload: this.reload() }));

  result = toSignal(
    toObservable(this.request).pipe(
      tap(() => {
        this.errorMessage.set(null);
        this.loading.set(true);
      }),
      switchMap(({ filters, page }) => this.assignmentSrv.find({
        categoria: filters.categoria,
        status: filters.status,
        dueFrom: filters.dueFrom,
        dueTo: filters.dueTo,
        search: filters.search,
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
    { initialValue: null as Paginated<CourseAssignment> | null }
  );

  categories = toSignal(this.courseSrv.categories().pipe(catchError(() => of([] as string[]))), { initialValue: [] as string[] });

  protected canComplete = canComplete;
  protected dueInfo = dueInfo;

  setFilters(event: AssignmentFilterEvent) {
    this.successMessage.set(null);
    this.url.setFilters(event);
  }

  setTab(status: string | null) {
    this.setFilters({ ...this.filters(), status });
  }

  setPage(page: number) {
    this.url.setPage(page);
  }

  open(a: CourseAssignment) {
    this.router.navigate(['/i-miei-corsi', a.id]);
  }

  retry() {
    this.reload.update(value => value + 1);
  }

  async complete(assignment: CourseAssignment) {
    const ref = this.modal.open(CompleteDialogComponent, { centered: true });
    ref.componentInstance.assignment = assignment;
    try {
      const updated: CourseAssignment = await ref.result;
      this.successMessage.set(`«${updated.courseTitleSnapshot}» segnato come completato.`);
      this.retry();
    } catch {
      // modal chiuso senza conferma
    }
  }
}
