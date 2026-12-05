import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthSessionService } from '../../core/services/auth-session.service';
import { AccountService } from '../../core/services/demo-apis';

interface AccountLink {
  path: string;
  label: string;
  icon: string;
  exact: boolean;
}

/** Layout da área do cliente: menu lateral + a página filha. */
@Component({
  selector: 'app-account',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './account.component.html',
})
export class AccountComponent {
  private readonly router = inject(Router);
  protected readonly session = inject(AuthSessionService);
  protected readonly photoUrl = inject(AccountService).photoUrl;

  protected readonly links: AccountLink[] = [
    { path: '/conta', label: 'Minha conta', exact: true, icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
    { path: '/conta/pedidos', label: 'Meus pedidos', exact: false, icon: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8' },
    {
      path: '/conta/enderecos',
      label: 'Endereços',
      exact: false,
      icon: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    },
  ];

  protected logout(): void {
    this.session.end();
    this.router.navigateByUrl('/');
  }
}
