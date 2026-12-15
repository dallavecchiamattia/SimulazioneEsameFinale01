import { computed, EnvironmentProviders, Injectable, Provider, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { DEFAULT_COUNTRY_CODE } from '../app.config';
import { AuthService, User } from '../services/auth.service';
import { Product } from '../entities';
import { ProductService } from '../services/product.service';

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
  picture: '',
  role: 'user'
};

export const TEST_ADMIN: User = {
  ...TEST_USER,
  id: 'admin-1',
  firstName: 'Admin',
  lastName: 'Template',
  fullName: 'Admin Template',
  role: 'admin'
};

export const SAMPLE_PRODUCT: Product = {
  id: 'product-1',
  name: 'Prodotto di test',
  description: 'Descrizione di test',
  netPrice: 10,
  weight: 100,
  discount: 0
};

@Injectable()
export class ProductServiceStub {
  find() {
    return of([SAMPLE_PRODUCT]);
  }

  getById() {
    return of(SAMPLE_PRODUCT);
  }
}

export const testProviders: Array<Provider | EnvironmentProviders> = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  CurrencyPipe,
  { provide: DEFAULT_COUNTRY_CODE, useValue: 'IT' },
  { provide: AuthService, useClass: AuthServiceStub }
];

export const productTestProviders: Array<Provider | EnvironmentProviders> = [
  ...testProviders,
  { provide: ProductService, useClass: ProductServiceStub }
];
