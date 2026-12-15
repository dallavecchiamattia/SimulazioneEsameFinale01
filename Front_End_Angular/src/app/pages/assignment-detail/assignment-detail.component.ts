import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { CourseAssignment } from '../../entities';
import { AuthService } from '../../services/auth.service';
import { ConfirmService } from '../../services/confirm.service';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { CompleteDialogComponent } from '../../components/complete-dialog/complete-dialog.component';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { canChange, canComplete, dueInfo } from '../../utils/assignment-utils';

// Dettaglio di una assegnazione (GET /api/assegnazioni-corsi/:id), usato da dipendente e referente.
@Component({
  selector: 'app-assignment-detail',
  imports: [DatePipe, RouterLink, LoadStateComponent, StatusBadgeComponent],
  templateUrl: './assignment-detail.component.html',
  styleUrl: './assignment-detail.component.css',
})
export class AssignmentDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private assignmentSrv = inject(CourseAssignmentService);
  private modal = inject(NgbModal);
  private confirmSrv = inject(ConfirmService);
  protected authSrv = inject(AuthService);

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  actionError = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  private reload = signal(0);

  private id = toSignal(this.route.paramMap.pipe(map(params => params.get('id')!)), { initialValue: this.route.snapshot.paramMap.get('id')! });
  private request = computed(() => ({ id: this.id(), reload: this.reload() }));

  assignment = toSignal(
    toObservable(this.request).pipe(
      tap(() => {
        this.loading.set(true);
        this.errorMessage.set(null);
      }),
      switchMap(({ id }) => this.assignmentSrv.getById(id).pipe(
        tap(() => this.loading.set(false)),
        catchError(err => {
          this.errorMessage.set(getApiErrorMessage(err));
          this.loading.set(false);
          return of(null);
        })
      ))
    ),
    { initialValue: null as CourseAssignment | null }
  );

  protected isAdmin = this.authSrv.isAdmin;
  protected backLink = computed(() => this.isAdmin() ? '/assegnazioni' : '/i-miei-corsi');
  protected canComplete = canComplete;
  protected canChange = canChange;
  protected dueInfo = dueInfo;

  retry() {
    this.reload.update(value => value + 1);
  }

  async complete(assignment: CourseAssignment) {
    this.actionError.set(null);
    const ref = this.modal.open(CompleteDialogComponent, { centered: true });
    ref.componentInstance.assignment = assignment;
    try {
      await ref.result;
      this.successMessage.set('Corso segnato come completato.');
      this.retry();
    } catch {
      // modal chiuso senza conferma
    }
  }

  async cancel(assignment: CourseAssignment) {
    this.actionError.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Annulla assegnazione',
      message: `Vuoi annullare l'assegnazione di «${assignment.courseTitleSnapshot}» a ${assignment.employeeFullName}?`,
      confirmLabel: 'Annulla assegnazione',
      danger: true
    });
    if (!ok) return;
    this.assignmentSrv.cancel(assignment.id).subscribe({
      next: () => {
        this.successMessage.set('Assegnazione annullata.');
        this.retry();
      },
      error: err => this.actionError.set(getApiErrorMessage(err))
    });
  }

  async remove(assignment: CourseAssignment) {
    this.actionError.set(null);
    const ok = await this.confirmSrv.ask({
      title: 'Elimina assegnazione',
      message: `Vuoi eliminare definitivamente l'assegnazione di «${assignment.courseTitleSnapshot}» a ${assignment.employeeFullName}?`,
      confirmLabel: 'Elimina',
      danger: true
    });
    if (!ok) return;
    this.assignmentSrv.remove(assignment.id).subscribe({
      next: () => this.router.navigate(['/assegnazioni']),
      error: err => this.actionError.set(getApiErrorMessage(err))
    });
  }
}
