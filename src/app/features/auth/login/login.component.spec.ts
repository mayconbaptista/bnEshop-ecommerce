import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { LoginComponent } from './login.component';
import { appTestProviders } from '../../../core/testing/test-providers';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { PASSWORD_STORE } from '../../../core/services/browser-credentials.service';
import { authJwt } from '../../../core/testing/fake-jwt';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let http: HttpTestingController;
  let router: Router;
  let passwordStore: jasmine.Spy;

  const fill = (email: string, password: string) => {
    const el: HTMLElement = fixture.nativeElement;
    const emailInput = el.querySelector<HTMLInputElement>('input[type=email]')!;
    const passwordInput = el.querySelector<HTMLInputElement>('#login-password')!;
    emailInput.value = email;
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));
  };

  const submit = () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  const loginSucceeds = () =>
    http
      .expectOne((r) => r.url.endsWith('/api/Auth/login'))
      .flush({ userId: '1', accessToken: authJwt(), expirationAt: new Date() });

  beforeEach(async () => {
    passwordStore = jasmine.createSpy('passwordStore').and.resolveTo(undefined);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [...appTestProviders(), { provide: PASSWORD_STORE, useValue: passwordStore }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(AuthSessionService).end());

  it('não chama a API e mostra os erros com o form vazio', () => {
    submit();

    http.expectNone((r) => r.url.endsWith('/api/Auth/login'));
    expect(fixture.nativeElement.textContent).toContain('Informe seu e-mail.');
    expect(fixture.nativeElement.textContent).toContain('Informe sua senha.');
  });

  it('volta para o returnUrl interno depois do login', () => {
    fixture.componentRef.setInput('returnUrl', '/checkout');
    fill('maria@exemplo.com', '123456');
    submit();

    loginSucceeds();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/checkout');
  });

  it('recusa returnUrl externo (open redirect)', () => {
    fixture.componentRef.setInput('returnUrl', '//site-malicioso.com');
    fill('maria@exemplo.com', '123456');
    submit();

    loginSucceeds();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('marca o e-mail como login para os gerenciadores de senha', () => {
    const email = fixture.nativeElement.querySelector('input[type=email]') as HTMLInputElement;
    expect(email.autocomplete).toBe('username');
  });

  it('com "Lembrar-me" marcado, oferece salvar a senha no navegador', () => {
    fill('maria@exemplo.com', '123456');
    submit();

    loginSucceeds();

    expect(passwordStore).toHaveBeenCalledOnceWith({ id: 'maria@exemplo.com', password: '123456' });
  });

  it('com "Lembrar-me" desmarcado, não oferece salvar a senha', () => {
    fill('maria@exemplo.com', '123456');
    (fixture.nativeElement.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    submit();

    loginSucceeds();

    expect(passwordStore).not.toHaveBeenCalled();
  });

  it('login recusado não oferece salvar a senha', () => {
    fill('maria@exemplo.com', 'senhaerrada');
    submit();

    http
      .expectOne((r) => r.url.endsWith('/api/Auth/login'))
      .flush({ title: 'Credenciais inválidas' }, { status: 400, statusText: 'Bad Request' });

    expect(passwordStore).not.toHaveBeenCalled();
  });

  it('esconde a senha ao enviar, para o navegador reconhecer o campo', () => {
    fill('maria@exemplo.com', '123456');
    (fixture.nativeElement.querySelector('button[aria-label="Mostrar senha"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#login-password') as HTMLInputElement).type).toBe('text');

    submit();

    expect((fixture.nativeElement.querySelector('#login-password') as HTMLInputElement).type).toBe('password');
    loginSucceeds();
  });
});
