import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, of, shareReplay, tap } from 'rxjs';
import { JwtService } from './jwt.service';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  picture: string;
  fullName: string;
  role: 'user' | 'admin';
}

export interface RegisterData {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  picture?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  protected http = inject(HttpClient);
  protected jwtSrv = inject(JwtService);

  protected _currentUser = signal<User | null>(null);
  currentUser = this._currentUser.asReadonly();

  isAuthenticated = computed(() => {
    return !!this.currentUser();
  });

  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  hasRole(role: string) {
    return this.currentUser()?.role === role;
  }

  // Carica l'utente una sola volta (se c'è un token) e rende l'esito
  // condiviso alle guardie: così un refresh su /checkout o /admin non
  // reindirizza al login prima che /api/users/me abbia risposto.
  private initialization$ = this.jwtSrv.hasToken()
    ? this.fetchUser().pipe(shareReplay(1))
    : of(null);

  constructor() {
    // Evita una richiesta inutile (e un 401 in console) per i visitatori anonimi.
    this.initialization$.subscribe();
  }

  whenReady() {
    return this.initialization$;
  }

  fetchUser() {
    return this.http.get<User>('/api/users/me')
      .pipe(
        catchError(() => {
          this.jwtSrv.removeToken();
          return of(null)
        }),
        tap(user => this._currentUser.set(user))
      )
  }

  register(data: RegisterData) {
    return this.http.post<User>('/api/register', data);
  }

  login(username: string, password: string) {
    return this.http.post<{ user: User, token: string }>('/api/login', { username, password })
      .pipe(
        tap(res => this.jwtSrv.setToken(res.token)),
        map(res => res.user),
        tap(user => this._currentUser.set(user))
      );
  }

  logout() {
    this.jwtSrv.removeToken();
    this._currentUser.set(null);
  }

}
