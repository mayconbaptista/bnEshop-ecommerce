import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { RegisterComponent } from './register.component';
import { appTestProviders } from '../../../core/testing/test-providers';
import { PASSWORD_STORE } from '../../../core/services/browser-credentials.service';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let http: HttpTestingController;
  let passwordStore: jasmine.Spy;

  const type = (selector: string, value: string) => {
    const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
  };

  const fillValidForm = () => {
    type('input[autocomplete=name]', 'Maria Silva');
    type('input[type=email]', 'maria@exemplo.com');
    type('input[type=tel]', '11912345678');
    type('#register-password', '123456');
    type('#register-confirm', '123456');
    (fixture.nativeElement.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    fixture.detectChanges();
  };

  const submit = () => fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

  beforeEach(async () => {
    passwordStore = jasmine.createSpy('passwordStore').and.resolveTo(undefined);

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [...appTestProviders(), { provide: PASSWORD_STORE, useValue: passwordStore }],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    http = TestBed.inject(HttpTestingController);
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture.detectChanges();
  });

  it('aplica a máscara no celular e envia só os dígitos ao Auth', () => {
    fillValidForm();

    expect((fixture.nativeElement.querySelector('input[type=tel]') as HTMLInputElement).value).toBe('(11) 91234-5678');

    submit();
    const req = http.expectOne((r) => r.url.endsWith('/api/Auth/register'));
    expect(req.request.body.phoneNumber).toBe('11912345678');
  });

  it('avisa quando as senhas não coincidem', () => {
    type('#register-password', '123456');
    type('#register-confirm', '654321');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('As senhas não coincidem');
  });

  it('conta criada: oferece salvar a senha com o e-mail como login, e não o celular', () => {
    fillValidForm();
    submit();

    http.expectOne((r) => r.url.endsWith('/api/Auth/register')).flush(null, { status: 204, statusText: 'No Content' });

    expect(passwordStore).toHaveBeenCalledOnceWith({
      id: 'maria@exemplo.com',
      password: '123456',
      name: 'Maria Silva',
    });
  });

  it('cadastro recusado não oferece salvar a senha', () => {
    fillValidForm();
    submit();

    http
      .expectOne((r) => r.url.endsWith('/api/Auth/register'))
      .flush({ title: 'E-mail já cadastrado' }, { status: 400, statusText: 'Bad Request' });

    expect(passwordStore).not.toHaveBeenCalled();
  });

  it('marca o e-mail como login para os gerenciadores de senha', () => {
    const email = fixture.nativeElement.querySelector('input[type=email]') as HTMLInputElement;
    expect(email.autocomplete).toBe('username');
  });
});
