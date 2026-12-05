import { Component, computed, input, output } from '@angular/core';

export type CheckoutStep = 'address' | 'delivery' | 'payment' | 'done';

const STEPS: { id: CheckoutStep; label: string }[] = [
  { id: 'address', label: 'Endereço' },
  { id: 'delivery', label: 'Entrega' },
  { id: 'payment', label: 'Pagamento' },
  { id: 'done', label: 'Confirmação' },
];

/** Indicador de etapas. Etapas concluídas viram link só enquanto `canGoBack`. */
@Component({
  selector: 'app-checkout-steps',
  template: `
    <nav aria-label="Etapas do checkout" class="border-b border-gray-200 bg-white">
      <ol class="mx-auto flex max-w-screen-lg flex-wrap gap-x-7 gap-y-2 px-4 py-4 text-sm">
        @for (step of steps(); track step.id; let i = $index) {
          <li class="flex items-center gap-2" [attr.aria-current]="step.state === 'current' ? 'step' : null">
            @switch (step.state) {
              @case ('done') {
                <span class="flex size-7 items-center justify-center rounded-full bg-gray-900 text-white" aria-hidden="true">
                  <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
                </span>
                @if (canGoBack()) {
                  <button type="button" (click)="back.emit(step.id)" class="bn-link text-gray-900">{{ step.label }}</button>
                } @else {
                  <span class="text-gray-900">{{ step.label }}</span>
                }
                <span class="sr-only">(concluída)</span>
              }
              @case ('current') {
                <span class="flex size-7 items-center justify-center rounded-full bg-yellow-400 text-[13px] font-bold text-gray-900" aria-hidden="true">{{ i + 1 }}</span>
                <span class="font-bold text-gray-900">{{ step.label }}</span>
              }
              @default {
                <span class="flex size-7 items-center justify-center rounded-full border border-gray-400 text-[13px] text-gray-600" aria-hidden="true">{{ i + 1 }}</span>
                <span class="text-gray-600">{{ step.label }}</span>
              }
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class CheckoutStepsComponent {
  readonly current = input.required<CheckoutStep>();
  readonly canGoBack = input(true);
  readonly back = output<CheckoutStep>();

  protected readonly steps = computed(() => {
    const currentIndex = STEPS.findIndex((s) => s.id === this.current());
    return STEPS.map((step, i) => ({
      ...step,
      state: i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'todo',
    }));
  });
}
