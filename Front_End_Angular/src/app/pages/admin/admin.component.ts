import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { UserService } from '../../services/user.service';
import { getApiErrorMessage } from '../../utils/api-error';
import { BehaviorSubject, catchError, finalize, of, switchMap, tap } from 'rxjs';

// Pagina di esempio riservata agli admin:
// rotta protetta da roleGuard (data.roles=['admin']) e API protetta da requireRole('admin').
@Component({
  selector: 'app-admin',
  imports: [AsyncPipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  protected userSrv = inject(UserService);

  errorMessage = signal<string | null>(null);
  loading = signal(false);

  private reload$ = new BehaviorSubject<void>(undefined);

  users$ = this.reload$.pipe(
    tap(() => {
      this.errorMessage.set(null);
      this.loading.set(true);
    }),
    switchMap(() => this.userSrv.findAll().pipe(
      catchError(err => {
        this.errorMessage.set(getApiErrorMessage(err));
        return of([]);
      }),
      finalize(() => this.loading.set(false))
    ))
  );

  retry() {
    this.reload$.next();
  }
}
