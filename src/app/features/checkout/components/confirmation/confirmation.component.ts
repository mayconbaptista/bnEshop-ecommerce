import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order } from '../../../../core/models/order';

@Component({
  selector: 'app-confirmation',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="mx-auto flex w-full max-w-[880px] flex-col gap-6">
      <section class="bn-card flex flex-col items-center gap-3.5 px-8 py-10 text-center">
        <span class="flex size-16 items-center justify-center rounded-full bg-yellow-400" aria-hidden="true">
          <svg class="size-8 text-gray-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </span>
        <h1 class="text-[30px] font-bold text-gray-900">Pagamento aprovado!</h1>
        <p class="max-w-[520px] text-base leading-relaxed text-gray-600">
          O pedido <strong class="text-gray-900">#{{ order().number }}</strong> já está sendo preparado.
        </p>
        <div class="mt-2 flex flex-wrap justify-center gap-3">
          <a routerLink="/conta/pedidos" class="bn-btn-primary">Acompanhar pedido</a>
          <a routerLink="/" class="bn-btn-outline min-h-12">Continuar comprando</a>
        </div>
      </section>

      <section aria-label="Andamento do pedido" class="bn-card px-8">
        <ol class="grid grid-cols-4 gap-3 text-center text-sm">
          <li class="flex flex-col items-center gap-2 font-medium text-gray-900"><span class="size-3.5 rounded-full bg-gray-900"></span>Pago</li>
          <li class="flex flex-col items-center gap-2 font-medium text-gray-900" aria-current="step"><span class="size-3.5 rounded-full bg-yellow-400 ring-4 ring-amber-100"></span>Em separação</li>
          <li class="flex flex-col items-center gap-2 text-gray-600"><span class="size-3.5 rounded-full border-2 border-gray-400"></span>Enviado</li>
          <li class="flex flex-col items-center gap-2 text-gray-600"><span class="size-3.5 rounded-full border-2 border-gray-400"></span>Entregue</li>
        </ol>
      </section>

      <section class="grid gap-6 sm:grid-cols-2">
        <div class="bn-card flex flex-col gap-2 text-sm">
          <h2 class="mb-1 text-base font-medium text-gray-900">Entrega</h2>
          <span class="text-gray-900">{{ order().address.recipient }}</span>
          <span class="text-gray-600">{{ order().address.street }}, {{ order().address.number }} · {{ order().address.city }} – {{ order().address.state }}</span>
          <span class="text-gray-600">{{ order().shipping.label }} · até {{ order().shipping.estimatedDays }} dias úteis</span>
        </div>
        <div class="bn-card flex flex-col gap-2 text-sm">
          <h2 class="mb-1 text-base font-medium text-gray-900">Pagamento</h2>
          <div class="flex justify-between"><span class="text-gray-600">Pix</span><span class="text-gray-900">Aprovado</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Subtotal</span><span class="text-gray-900">{{ order().subtotal | currency: 'BRL' }}</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Frete</span><span class="text-gray-900">{{ order().shipping.price === 0 ? 'Grátis' : (order().shipping.price | currency: 'BRL') }}</span></div>
          <div class="mt-1 flex justify-between border-t border-gray-200 pt-2.5 text-base font-bold text-gray-900"><span>Total</span><span>{{ order().total | currency: 'BRL' }}</span></div>
        </div>
      </section>
    </div>
  `,
})
export class ConfirmationComponent {
  readonly order = input.required<Order>();
}
