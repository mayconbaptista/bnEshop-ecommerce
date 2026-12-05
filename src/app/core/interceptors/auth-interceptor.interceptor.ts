import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthSessionService } from '../services/auth-session.service';

export const authInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  // accessToken() devolve null se o token venceu: não adianta mandar um
  // Bearer que o backend vai recusar com 401.
  const token = inject(AuthSessionService).accessToken();

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
