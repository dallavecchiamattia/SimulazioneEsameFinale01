import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, map, Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { CourseService } from '../../services/course.service';
import { UserService } from '../../services/user.service';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { addDaysIso, DUE_SOON_DAYS, todayIso } from '../../utils/date-utils';

// Dashboard per ruolo. I contatori sono pagination.totalItems con limit=1 (nessun endpoint nuovo).
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, LoadStateComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private authSrv = inject(AuthService);
  private assignmentSrv = inject(CourseAssignmentService);
  private courseSrv = inject(CourseService);
  private userSrv = inject(UserService);

  user = this.authSrv.currentUser;
  isAdmin = this.authSrv.isAdmin;

  today = todayIso();
  soonLimit = addDaysIso(this.today, DUE_SOON_DAYS);
  soonDays = DUE_SOON_DAYS;

  counters = signal<Record<string, number> | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.errorMessage.set(null);
    const total = map((res: { pagination: { totalItems: number } }) => res.pagination.totalItems);
    const counters$: Observable<Record<string, number>> = this.isAdmin()
      ? forkJoin({
          courses: this.courseSrv.find({ limit: 1 }).pipe(total),
          activeCourses: this.courseSrv.find({ active: true, limit: 1 }).pipe(total),
          assignments: this.assignmentSrv.find({ limit: 1 }).pipe(total),
          assigned: this.assignmentSrv.find({ status: 'Assegnato', limit: 1 }).pipe(total),
          overdue: this.assignmentSrv.find({ status: 'Scaduto', limit: 1 }).pipe(total),
          employees: this.userSrv.find({ limit: 1 }).pipe(total)
        })
      : forkJoin({
          toComplete: this.assignmentSrv.find({ status: 'Assegnato', limit: 1 }).pipe(total),
          dueSoon: this.assignmentSrv.find({ status: 'Assegnato', dueFrom: this.today, dueTo: this.soonLimit, limit: 1 }).pipe(total),
          overdue: this.assignmentSrv.find({ status: 'Scaduto', limit: 1 }).pipe(total),
          completed: this.assignmentSrv.find({ status: 'Completato', limit: 1 }).pipe(total)
        });
    counters$.subscribe({
      next: counters => {
        this.counters.set(counters);
        this.loading.set(false);
      },
      error: err => {
        this.errorMessage.set(getApiErrorMessage(err));
        this.loading.set(false);
      }
    });
  }
}
