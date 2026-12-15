import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { isNil, omitBy } from 'lodash';
import { Employee, Paginated } from '../entities';

export type EmployeeFilter = {
  search?: string | null;
  page?: number | null;
  limit?: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);

  // Solo i referenti possono chiamarla (backend: requireRole('admin')).
  find(filters: EmployeeFilter = {}) {
    const params = omitBy(filters, isNil) as Record<string, string | number>;
    return this.http.get<Paginated<Employee>>('/api/users', { params });
  }
}
