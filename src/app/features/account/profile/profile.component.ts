import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { AccountService } from '../../../core/services/demo-apis';
import { cpfValidator, matchFields, phoneValidator } from '../../../core/validators/br-validators';
import { DemoNoticeComponent } from '../../../shared/components/demo-notice/demo-notice.component';
import { InputMaskDirective } from '../../../shared/directives/input-mask.directive';

type ProfileStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, DemoNoticeComponent, InputMaskDirective],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);
  private readonly account = inject(AccountService);

  protected readonly session = inject(AuthSessionService);
  protected readonly photoUrl = this.account.photoUrl;

  protected readonly status = signal<ProfileStatus>('loading');
  protected readonly savingProfile = signal(false);
  protected readonly uploadingPhoto = signal(false);
  protected readonly savingPassword = signal(false);
  protected readonly photoError = signal<string | null>(null);

  protected readonly profileForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    phone: ['', phoneValidator],
    cpf: ['', cpfValidator],
    birthDate: [''],
    notifyOrders: [true],
    notifyOffers: [false],
  });

  protected readonly passwordForm = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: matchFields('newPassword', 'confirmPassword') }
  );

  ngOnInit(): void {
    this.loadProfile();
  }

  protected loadProfile(): void {
    this.status.set('loading');
    this.account
      .getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.profileForm.reset(profile);
          this.status.set('ready');
        },
        error: () => this.status.set('error'),
      });
  }

  protected invalid(name: 'fullName' | 'phone' | 'cpf'): boolean {
    const control = this.profileForm.controls[name];
    return control.invalid && control.touched;
  }

  protected passwordInvalid(name: 'currentPassword' | 'newPassword'): boolean {
    const control = this.passwordForm.controls[name];
    return control.invalid && control.touched;
  }

  protected passwordsDiffer(): boolean {
    return this.passwordForm.hasError('passwordMismatch') && this.passwordForm.controls.confirmPassword.touched;
  }

  protected onPhotoSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = ''; // permite escolher o mesmo arquivo de novo
    if (!file) {
      return;
    }

    this.photoError.set(null);
    this.uploadingPhoto.set(true);
    this.account
      .setPhoto(file)
      .pipe(
        finalize(() => this.uploadingPhoto.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.toastr.success('Foto atualizada.'),
        error: (error: Error) => this.photoError.set(error.message),
      });
  }

  protected removePhoto(): void {
    this.account.removePhoto();
    this.photoError.set(null);
  }

  protected saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.savingProfile.set(true);
    this.account
      .updateProfile(this.profileForm.getRawValue())
      .pipe(
        finalize(() => this.savingProfile.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((profile) => {
        this.profileForm.reset(profile);
        this.toastr.success('Dados salvos.');
      });
  }

  protected changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    this.savingPassword.set(true);
    this.account
      .changePassword(currentPassword, newPassword)
      .pipe(
        finalize(() => this.savingPassword.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.passwordForm.reset();
          this.toastr.success('Senha atualizada.');
        },
        error: (error: Error) => this.toastr.info(error.message),
      });
  }

  protected deleteAccount(): void {
    if (!confirm('Excluir a conta apaga seus dados e o histórico de pedidos. Continuar?')) {
      return;
    }
    this.account
      .deleteAccount()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.session.end(),
        error: (error: Error) => this.toastr.info(error.message),
      });
  }
}
