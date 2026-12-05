import { Provider } from '@angular/core';
import {
  AccountService,
  AddressService,
  OrderService,
  PixService,
  ShippingService,
} from '../demo-apis';
import { MockAccountService } from './mock-account.service';
import { MockAddressService } from './mock-address.service';
import { MockPixService, MockShippingService } from './mock-checkout-extras.service';
import { MockOrderService } from './mock-order.service';

/**
 * Liga as portas de `demo-apis.ts` às implementações de demonstração. Quando
 * um endpoint existir, troca-se só a linha dele por `useClass: HttpXService`.
 */
export function provideDemoApis(): Provider[] {
  return [
    { provide: AddressService, useClass: MockAddressService },
    { provide: OrderService, useClass: MockOrderService },
    { provide: ShippingService, useClass: MockShippingService },
    { provide: PixService, useClass: MockPixService },
    { provide: AccountService, useClass: MockAccountService },
  ];
}
