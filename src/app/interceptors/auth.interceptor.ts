import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('jwt_token');
  const isPublicEndpoint = req.url.endsWith('/login') || req.url.endsWith('/signup');

  const authReq = token && !isPublicEndpoint
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if ((error.status === 401 || error.status === 403) && !isPublicEndpoint) {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_name');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
