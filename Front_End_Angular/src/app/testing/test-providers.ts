import { computed, EnvironmentProviders, Injectable, Provider, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService, User } from '../services/auth.service';

// Stub di AuthService per i test dei componenti: evita chiamate reali a /api/users/me
// e permette di impostare l'utente corrente (anonimo, user, admin).
@Injectable()
export class AuthServiceStub {
  private _currentUser = signal<User | null>(null);
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser());
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  hasRole(role: string) {
    return this._currentUser()?.role === role;
  }

  setUser(user: User | null) {
    this._currentUser.set(user);
  }

  fetchUser() {
    return of(this._currentUser());
  }

  whenReady() {
    return of(this._currentUser());
  }

  register() {
    return of(TEST_USER);
  }

  login() {
    return of(TEST_USER);
  }

  logout() {
    this._currentUser.set(null);
  }
}

export const TEST_USER: User = {
  id: 'user-1',
  firstName: 'Mario',
  lastName: 'Rossi',
  fullName: 'Mario Rossi',
  role: 'user'
};

export const TEST_ADMIN: User = {
  ...TEST_USER,
  id: 'admin-1',
  firstName: 'Admin',
  lastName: 'Academy',
  fullName: 'Admin Academy',
  role: 'admin'
};

export const testProviders: Array<Provider | EnvironmentProviders> = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  { provide: AuthService, useClass: AuthServiceStub }
];
