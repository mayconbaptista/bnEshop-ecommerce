import { Component, inject, input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

interface SocialProvider {
  name: string;
  viewBox: string;
  path: string;
}

/**
 * Botões de login social. O Auth ainda não tem OAuth; em vez de botões mudos,
 * o clique avisa que o provedor não está disponível.
 */
@Component({
  selector: 'app-social-login',
  template: `
    <div class="grid grid-cols-4 gap-2">
      @for (provider of providers; track provider.name) {
        <button
          type="button"
          (click)="notAvailable(provider.name)"
          [attr.aria-label]="verb() + ' com ' + provider.name"
          class="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
        >
          <svg class="size-[18px]" fill="currentColor" aria-hidden="true" [attr.viewBox]="provider.viewBox">
            <path [attr.d]="provider.path" />
          </svg>
        </button>
      }
    </div>
  `,
})
export class SocialLoginComponent {
  /** "Entrar" ou "Cadastrar": só muda o aria-label. */
  readonly verb = input<string>('Entrar');

  private readonly toastr = inject(ToastrService);

  protected readonly providers: SocialProvider[] = [
    {
      name: 'Google',
      viewBox: '0 0 488 512',
      path: 'M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z',
    },
    {
      name: 'Facebook',
      viewBox: '0 0 320 512',
      path: 'M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z',
    },
    {
      name: 'X',
      viewBox: '0 0 512 512',
      path: 'M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z',
    },
    {
      name: 'GitHub',
      viewBox: '0 0 24 24',
      path: 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z',
    },
  ];

  protected notAvailable(provider: string): void {
    this.toastr.info(`O login com ${provider} ainda não está disponível.`);
  }
}
