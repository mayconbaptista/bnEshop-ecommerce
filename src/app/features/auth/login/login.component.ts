import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { BrowserCredentialsService } from '../../../core/services/browser-credentials.service';
import { LoginApiService } from '../../../core/services/login-api.service';
import { NotificationHandlerService } from '../../../core/services/notification-handler.service';
import { SocialLoginComponent } from '../components/social-login/social-login.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, SocialLoginComponent],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notification = inject(NotificationHandlerService);
  private readonly toastr = inject(ToastrService);
  private readonly loginApiService = inject(LoginApiService);
  private readonly credentials = inject(BrowserCredentialsService);

  /** Vem da query string (withComponentInputBinding): para onde voltar após o login. */
  readonly returnUrl = input<string>();

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);

  protected readonly loginForm = this.fb.nonNullable.group({
    userEmail: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  protected invalid(name: 'userEmail' | 'password'): boolean {
    const control = this.loginForm.controls[name];
    return control.invalid && control.touched;
  }

  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { userEmail, password, rememberMe } = this.loginForm.getRawValue();
    // Senha visível é type="text": o navegador não a reconhece como senha.
    this.showPassword.set(false);
    this.submitting.set(true);

    this.loginApiService
      .login({ userEmail, password }, rememberMe)
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          // "Lembrar-me" desmarcado é o sinal de computador compartilhado: não oferece salvar a senha.
          if (rememberMe) {
            this.credentials.save({ id: userEmail, password });
          }
          this.notification.handleHttpSuccess('Login realizado com sucesso.');
          this.router.navigateByUrl(this.safeReturnUrl());
        },
        error: (error: HttpErrorResponse) => this.notification.handleHttpError(error),
      });
  }

  protected forgotPassword(): void {
    this.toastr.info('A recuperação de senha ainda não está disponível.');
  }

  /**
   * Só aceita caminho interno ("/checkout"). "//site.com" ou uma URL absoluta
   * seriam um open redirect: um link de login levaria a um site de phishing.
   */
  private safeReturnUrl(): string {
    const url = this.returnUrl();
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/';
  }
}
