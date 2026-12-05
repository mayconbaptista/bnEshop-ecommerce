import { Component, computed, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PixCharge } from '../../../../core/models/order';
import { DemoNoticeComponent } from '../../../../shared/components/demo-notice/demo-notice.component';

@Component({
  selector: 'app-pix-step',
  imports: [CurrencyPipe, DemoNoticeComponent],
  templateUrl: './pix-step.component.html',
})
export class PixStepComponent {
  readonly charge = input<PixCharge | null>(null);
  readonly remainingMs = input.required<number>();
  readonly copied = input(false);
  readonly busy = input(false);

  readonly copy = output<void>();
  readonly regenerate = output<void>();
  readonly confirmDemo = output<void>();

  protected readonly expired = computed(() => this.charge() !== null && this.remainingMs() <= 0);

  protected readonly countdown = computed(() => {
    const totalSeconds = Math.max(0, Math.ceil(this.remainingMs() / 1000));
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  });
}
