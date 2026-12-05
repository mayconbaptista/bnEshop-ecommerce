import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session.service';
import { authJwt, fakeJwt } from '../testing/fake-jwt';

describe('AuthSessionService', () => {
  let service: AuthSessionService;

  beforeEach(() => {
    localStorage.removeItem('accessToken');
    sessionStorage.removeItem('accessToken');
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSessionService);
  });

  afterEach(() => service.end());

  it('começa sem sessão quando não há token guardado', () => {
    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.accessToken()).toBeNull();
  });

  it('lê id, e-mail e nome de exibição das claims do Auth', () => {
    service.start(authJwt({ id: 'abc', email: 'maria.silva@exemplo.com' }), true);

    const user = service.user();
    expect(user?.id).toBe('abc');
    expect(user?.email).toBe('maria.silva@exemplo.com');
    expect(user?.displayName).toBe('maria.silva');
    expect(user?.initials).toBe('MA');
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('aceita os nomes longos de claim (JsonWebTokenHandler)', () => {
    service.start(
      fakeJwt({
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier': 'id-longo',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress': 'ana@exemplo.com',
        exp: Math.floor(Date.now() / 1000) + 60,
      }),
      true
    );

    expect(service.user()?.id).toBe('id-longo');
    expect(service.user()?.email).toBe('ana@exemplo.com');
  });

  it('considera token vencido como sem sessão e não o envia', () => {
    service.start(authJwt({ expiresInSeconds: -10 }), true);

    expect(service.user()).not.toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.accessToken()).toBeNull();
  });

  it('ignora token malformado', () => {
    service.start('nao-e-um-jwt', true);
    expect(service.user()).toBeNull();
  });

  it('"Lembrar-me" decide entre localStorage e sessionStorage', () => {
    const token = authJwt();

    service.start(token, false);
    expect(sessionStorage.getItem('accessToken')).toBe(token);
    expect(localStorage.getItem('accessToken')).toBeNull();

    service.start(token, true);
    expect(localStorage.getItem('accessToken')).toBe(token);
    expect(sessionStorage.getItem('accessToken')).toBeNull();
  });

  it('end() limpa o storage e o signal', () => {
    service.start(authJwt(), true);
    service.end();

    expect(service.user()).toBeNull();
    expect(localStorage.getItem('accessToken')).toBeNull();
  });
});
