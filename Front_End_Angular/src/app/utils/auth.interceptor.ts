import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { JwtService } from '../services/jwt.service';
import { inject, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authToken = inject(JwtService).getToken();
  const injector = inject(Injector);

  const request = authToken
    ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${authToken}`) })
    : req;

  return next(request).pipe(
    catchError(err => {
      // Token scaduto o rimosso: 401 su una chiamata autenticata (non sul login stesso)
      // -> sessione chiusa e redirect al login con la pagina di destinazione.
      if (err instanceof HttpErrorResponse && err.status === 401 && authToken && !req.url.endsWith('/api/login')) {
        const router = injector.get(Router);
        injector.get(AuthService).logout();
        if (!router.url.startsWith('/login')) {
          router.navigate(['/login'], { queryParams: { dest: router.url } });
        }
      }
      return throwError(() => err);
    })
  );
};
