import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { OrderItem, ShippingOption } from '../../../../core/models/order';

/**
 * Resumo lateral. Recebe os valores prontos: somar e decidir o frete é com o
 * container. Os botões da etapa entram por <ng-content>.
 */
@Component({
  selector: 'app-order-summary',
  imports: [CurrencyPipe],
  template: `
    <aside class="bn-card flex flex-col gap-4" aria-labelledby="order-summary-title">
      <h2 id="order-summary-title" class="text-lg font-medium text-gray-900">Resumo do pedido</h2>

      @if (loading()) {
        <div class="flex flex-col gap-3" aria-hidden="true">
          @for (n of [1, 2]; track n) {
            <div class="flex items-center gap-3">
              <span class="size-14 animate-pulse rounded-md bg-gray-200"></span>
              <span class="h-4 flex-1 animate-pulse rounded bg-gray-200"></span>
            </div>
          }
        </div>
      } @else {
        <ul class="flex flex-col gap-3">
          @for (item of items(); track item.productId) {
            <li class="flex items-center gap-3">
              <img [src]="item.imageUrl" [alt]="item.name" width="56" height="56" loading="lazy" class="size-14 shrink-0 rounded-md bg-gray-100 object-contain" />
              <div class="flex min-w-0 flex-1 flex-col text-sm">
                <span class="truncate font-medium text-gray-900">{{ item.name }}</span>
                <span class="text-gray-600">Qtd. {{ item.quantity }}</span>
              </div>
              <span class="text-sm font-medium text-gray-900">{{ item.unitPrice * item.quantity | currency: 'BRL' }}</span>
            </li>
          }
        </ul>
      }

      <dl class="flex flex-col gap-2 border-t border-gray-200 pt-4 text-sm">
        <div class="flex justify-between gap-3">
          <dt class="text-gray-600">Subtotal</dt>
          <dd class="text-gray-900">{{ subtotal() | currency: 'BRL' }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          @if (shipping(); as option) {
            <dt class="text-gray-600">Frete · {{ option.label }}</dt>
            <dd class="text-gray-900">{{ option.price === 0 ? 'Grátis' : (option.price | currency: 'BRL') }}</dd>
          } @else {
            <dt class="text-gray-600">Frete</dt>
            <dd class="text-gray-600">Calculado na entrega</dd>
          }
        </div>
      </dl>

      <div class="flex items-baseline justify-between border-t border-gray-200 pt-4">
        <span class="font-medium text-gray-900">Total</span>
        <span class="text-[22px] font-bold text-gray-900" aria-live="polite">{{ total() | currency: 'BRL' }}</span>
      </div>

      <ng-content />
    </aside>
  `,
})
export class OrderSummaryComponent {
  readonly items = input.required<OrderItem[]>();
  readonly subtotal = input.required<number>();
  readonly shipping = input<ShippingOption | null>(null);
  readonly total = input.required<number>();
  readonly loading = input(false);
}
