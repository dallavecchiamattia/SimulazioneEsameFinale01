import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Rotta protetta per ruolo, es:
// { path: 'admin', component: AdminComponent, canActivate: [roleGuard], data: { roles: ['admin'] } }
// - non autenticato -> /login?dest=<url richiesta>
// - autenticato ma senza ruolo -> /dashboard
export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authSrv = inject(AuthService);
  const router = inject(Router);

  const roles = route.data['roles'] as string[] | undefined;

  return authSrv.whenReady().pipe(
    map(() => {
      if (!authSrv.isAuthenticated()) {
        return router.createUrlTree(['/login'], { queryParams: { dest: state.url } });
      }

      if (roles?.length && !roles.some(role => authSrv.hasRole(role))) {
        return router.createUrlTree(['/dashboard']);
      }

      return true;
    })
  );
};
