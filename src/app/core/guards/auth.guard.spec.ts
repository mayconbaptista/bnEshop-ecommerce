import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthSessionService } from '../services/auth-session.service';
import { authJwt } from '../testing/fake-jwt';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/checkout' } as RouterStateSnapshot;
  let session: AuthSessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    session = TestBed.inject(AuthSessionService);
    session.end();
  });

  afterEach(() => session.end());

  it('libera quem tem sessão válida', () => {
    session.start(authJwt(), true);
    expect(executeGuard(route, state)).toBeTrue();
  });

  it('manda para o login guardando o destino', () => {
    const result = executeGuard(route, state) as UrlTree;

    expect(result instanceof UrlTree).toBeTrue();
    expect(result.toString()).toBe('/auth/login?returnUrl=%2Fcheckout');
  });

  it('trata token vencido como deslogado e limpa a sessão', () => {
    session.start(authJwt({ expiresInSeconds: -1 }), true);

    expect(executeGuard(route, state) instanceof UrlTree).toBeTrue();
    expect(session.user()).toBeNull();
  });
});
