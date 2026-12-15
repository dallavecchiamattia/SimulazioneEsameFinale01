import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Employee, Paginated } from '../../entities';
import { UserService } from '../../services/user.service';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { getApiErrorMessage } from '../../utils/api-error';
import { injectUrlFilters } from '../../utils/url-filters';

// Area referente: elenco paginato dei dipendenti con ricerca per nome, cognome o username.
@Component({
  selector: 'app-employees',
  imports: [ReactiveFormsModule, RouterLink, LoadStateComponent, PaginationComponent],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.css',
})
export class EmployeesComponent {
  private userSrv = inject(UserService);
  private fb = inject(FormBuilder);

  private url = injectUrlFilters(['search'] as const);

  searchForm = this.fb.group({ search: [this.url.filters().search ?? ''] });

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  private reload = signal(0);

  private request = computed(() => ({ search: this.url.filters().search, page: this.url.page(), reload: this.reload() }));

  result = toSignal(
    toObservable(this.request).pipe(
      tap(() => {
        this.errorMessage.set(null);
        this.loading.set(true);
      }),
      switchMap(({ search, page }) => this.userSrv.find({ search, page }).pipe(
        tap(() => this.loading.set(false)),
        catchError(err => {
          this.errorMessage.set(getApiErrorMessage(err));
          this.loading.set(false);
          return of(null);
        })
      ))
    ),
    { initialValue: null as Paginated<Employee> | null }
  );

  search() {
    this.url.setFilters({ search: (this.searchForm.getRawValue().search ?? '').trim() || null });
  }

  reset() {
    this.searchForm.reset({ search: '' });
    this.search();
  }

  setPage(page: number) {
    this.url.setPage(page);
  }

  retry() {
    this.reload.update(value => value + 1);
  }
}
