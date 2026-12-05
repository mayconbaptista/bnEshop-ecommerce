import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { RegisterComponent } from './register.component';

const REGISTER_URL = 'api/Auth/register';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let http: HttpTestingController;

  /** Preenche o formulário com dados válidos, variando só o nome. */
  function fillForm(fullName: string): void {
    component['registerForm'].setValue({
      fullName,
      email: 'fulano@example.com',
      phoneNumber: '11999999999',
      password: 'Test@123',
      confirmPassword: 'Test@123',
      acceptTerms: true,
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
        provideToastr(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // #16: o nome ia para o UserName do Identity, que recusa espaço e acento.
  for (const nome of ['maycon douglas', 'João da Silva']) {
    it(`aceita nome com espaço e acento: "${nome}"`, () => {
      fillForm(nome);
      expect(component['registerForm'].valid).toBeTrue();
    });
  }

  it('exige no mínimo 3 caracteres no nome', () => {
    fillForm('ab');
    expect(component['registerForm'].get('fullName')?.hasError('minlength')).toBeTrue();
  });

  it('envia "fullName" (e não "userName") no corpo do POST /register', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fillForm('João da Silva');

    component.onSubmit();

    const req = http.expectOne((r) => r.url.endsWith(REGISTER_URL));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.fullName).toBe('João da Silva');
    expect('userName' in req.request.body).toBeFalse();

    req.flush(null);
    expect(navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
