import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);

  // Solo gli admin possono chiamarla (backend: requireRole('admin')).
  findAll() {
    return this.http.get<User[]>('/api/users');
  }
}
