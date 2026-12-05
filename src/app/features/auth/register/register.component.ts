import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { UserRegister } from '../../../core/models';
import { BrowserCredentialsService } from '../../../core/services/browser-credentials.service';
import { LoginApiService } from '../../../core/services/login-api.service';
import { NotificationHandlerService } from '../../../core/services/notification-handler.service';
import { onlyDigits } from '../../../core/utils/br-format';
import { matchFields, phoneValidator } from '../../../core/validators/br-validators';
import { InputMaskDirective } from '../../../shared/directives/input-mask.directive';
import { SocialLoginComponent } from '../components/social-login/social-login.component';

type RegisterField = 'fullName' | 'email' | 'phoneNumber' | 'password' | 'confirmPassword' | 'acceptTerms';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, SocialLoginComponent, InputMaskDirective],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly loginApiService = inject(LoginApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notification = inject(NotificationHandlerService);
  private readonly credentials = inject(BrowserCredentialsService);

  // Espelha o [StringLength(150, MinimumLength = 3)] do UserCreateDTo.FullName no Auth.
  protected readonly fullNameMinLength = 3;
  protected readonly fullNameMaxLength = 150;

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);

  protected readonly registerForm = this.fb.nonNullable.group(
    {
      fullName: ['', [
        Validators.required,
        Validators.minLength(this.fullNameMinLength),
        Validators.maxLength(this.fullNameMaxLength),
      ]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, phoneValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue],
    },
    { validators: matchFields('password', 'confirmPassword') }
  );

  protected invalid(name: RegisterField): boolean {
    const control = this.registerForm.controls[name];
    return control.invalid && control.touched;
  }

  protected passwordsDiffer(): boolean {
    return this.registerForm.hasError('passwordMismatch') && this.registerForm.controls.confirmPassword.touched;
  }

  protected onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const value = this.registerForm.getRawValue();
    // O Auth valida [Phone]: vai só com dígitos, sem a máscara.
    const payload: UserRegister = { ...value, phoneNumber: onlyDigits(value.phoneNumber) };
    // Senha visível é type="text": o navegador não a reconhece como senha.
    this.showPassword.set(false);
    this.submitting.set(true);

    this.loginApiService
      .register(payload)
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          // O login é o e-mail (ADR-016). Se o usuário salvar, a tela de login já vem preenchida.
          this.credentials.save({ id: value.email, password: value.password, name: value.fullName });
          this.notification.handleHttpSuccess('Conta criada! Agora é só entrar.');
          this.router.navigate(['/auth/login'], {
            queryParams: this.route.snapshot.queryParams,
          });
        },
        error: (error: HttpErrorResponse) => this.notification.handleHttpError(error),
      });
  }
}
