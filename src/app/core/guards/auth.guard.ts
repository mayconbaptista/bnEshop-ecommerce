import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSessionService } from '../services/auth-session.service';

/**
 * Libera a rota só com sessão válida. Sem ela, manda para o login guardando o
 * destino em `returnUrl`, para a pessoa voltar ao checkout depois de entrar.
 *
 * O guard é só UX: quem protege os dados é o backend, que valida o JWT.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const session = inject(AuthSessionService);
  const router = inject(Router);

  if (session.isAuthenticated()) {
    return true;
  }

  // Token vencido: limpa para o menu não mostrar "Olá, fulano" sem sessão.
  session.end();

  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url },
  });
};
