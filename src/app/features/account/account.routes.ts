import { Routes } from '@angular/router';
import { AccountComponent } from './account.component';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: AccountComponent,
    children: [
      {
        path: '',
        title: 'Minha conta · BnEshop',
        loadComponent: () => import('./profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'pedidos',
        title: 'Meus pedidos · BnEshop',
        loadComponent: () => import('./orders/orders.component').then((m) => m.OrdersComponent),
      },
      {
        path: 'enderecos',
        title: 'Endereços · BnEshop',
        loadComponent: () => import('./addresses/addresses.component').then((m) => m.AddressesComponent),
      },
    ],
  },
];
