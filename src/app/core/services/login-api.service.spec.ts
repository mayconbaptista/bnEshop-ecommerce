import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LoginApiService } from './login-api.service';
import { AuthSessionService } from './auth-session.service';
import { authJwt } from '../testing/fake-jwt';

describe('LoginApiService', () => {
  let service: LoginApiService;
  let session: AuthSessionService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LoginApiService);
    session = TestBed.inject(AuthSessionService);
    http = TestBed.inject(HttpTestingController);
    session.end();
  });

  afterEach(() => {
    http.verify();
    session.end();
  });

  it('login abre a sessão com o token devolvido pelo Auth', () => {
    const accessToken = authJwt({ id: 'u-42' });

    service.login({ userEmail: 'maria@exemplo.com', password: '123456' }, false).subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/api/Auth/login'));
    expect(req.request.body).toEqual({ userEmail: 'maria@exemplo.com', password: '123456' });
    req.flush({ userId: 'u-42', accessToken, expirationAt: new Date() });

    expect(session.user()?.id).toBe('u-42');
    expect(sessionStorage.getItem('accessToken')).toBe(accessToken);
  });

  it('login com erro não abre sessão', () => {
    service.login({ userEmail: 'x@y.com', password: 'errada' }).subscribe({ error: () => undefined });
    http.expectOne((r) => r.url.endsWith('/api/Auth/login')).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(session.user()).toBeNull();
  });
});
