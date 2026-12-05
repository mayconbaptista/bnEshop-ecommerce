import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { AddressDraft } from '../../../../core/models/address';
import { ShippingOption, ShippingOptionId } from '../../../../core/models/order';
import { formatCep } from '../../../../core/utils/br-format';
import { DemoNoticeComponent } from '../../../../shared/components/demo-notice/demo-notice.component';

@Component({
  selector: 'app-delivery-step',
  imports: [CurrencyPipe, DemoNoticeComponent],
  template: `
    <div class="flex flex-col gap-6">
      <h1 class="text-[28px] font-bold text-gray-900">Como você quer receber?</h1>

      <div class="bn-card flex flex-wrap items-center gap-4 py-4">
        <svg class="size-[22px] text-gray-600" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
        <div class="flex min-w-[200px] flex-1 flex-col gap-0.5 text-sm">
          <span class="text-gray-600">Entregar em</span>
          <strong class="text-[15px] text-gray-900">
            {{ address().street }}, {{ address().number }} · {{ address().city }} – {{ address().state }} · CEP {{ cep(address().zipCode) }}
          </strong>
        </div>
        <button type="button" (click)="changeAddress.emit()" class="bn-link min-h-11 text-sm">Alterar</button>
      </div>

      <app-demo-notice>O frete ainda não é cotado pelo backend; os valores abaixo são simulados.</app-demo-notice>

      <fieldset class="bn-card flex flex-col gap-3" [attr.aria-busy]="loading()">
        <legend class="sr-only">Opções de frete</legend>
        <h2 class="text-lg font-medium text-gray-900" aria-hidden="true">Opções de frete</h2>
        @if (loading()) {
          @for (n of [1, 2, 3]; track n) {
            <div class="h-[74px] animate-pulse rounded-lg bg-gray-100" aria-hidden="true"></div>
          }
          <p role="status" class="sr-only">Calculando o frete…</p>
        } @else {
          @for (option of options(); track option.id) {
            <label
              class="flex cursor-pointer items-center gap-4 rounded-lg px-[18px] py-4"
              [class]="selected() === option.id ? 'border-2 border-gray-900 bg-amber-50' : 'm-px border border-gray-300'"
            >
              <input
                type="radio"
                name="shipping"
                class="size-[18px] shrink-0 accent-gray-900"
                [checked]="selected() === option.id"
                (change)="select.emit(option.id)"
              />
              <span class="flex min-w-0 flex-1 flex-col gap-1">
                <span class="text-base font-medium text-gray-900">{{ option.label }}</span>
                <span class="text-sm text-gray-600">
                  {{ option.id === 'pickup' ? 'Disponível em até ' : 'Chega em até ' }}{{ option.estimatedDays }} dias úteis
                </span>
              </span>
              <span class="text-base font-bold text-gray-900">{{ option.price === 0 ? 'Grátis' : (option.price | currency: 'BRL') }}</span>
            </label>
          }
        }
      </fieldset>
    </div>
  `,
})
export class DeliveryStepComponent {
  readonly address = input.required<AddressDraft>();
  readonly options = input.required<ShippingOption[]>();
  readonly selected = input<ShippingOptionId | null>(null);
  readonly loading = input(false);

  readonly select = output<ShippingOptionId>();
  readonly changeAddress = output<void>();

  protected readonly cep = formatCep;
}
