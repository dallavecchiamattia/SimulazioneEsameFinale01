import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authSrv = inject(AuthService);
  const router = inject(Router);

  const loginRedirect = () =>
    router.createUrlTree(['/login'], { queryParams: { dest: state.url } });

  // Aspetta il caricamento di /api/users/me (se c'è un token) prima di decidere.
  return authSrv.whenReady().pipe(
    map(() => authSrv.isAuthenticated() ? true : loginRedirect())
  );
};

// Rotta '': dashboard se autenticato, altrimenti login.
export const homeGuard: CanActivateFn = () => {
  const authSrv = inject(AuthService);
  const router = inject(Router);

  return authSrv.whenReady().pipe(
    map(() => router.createUrlTree([authSrv.isAuthenticated() ? '/dashboard' : '/login']))
  );
};
