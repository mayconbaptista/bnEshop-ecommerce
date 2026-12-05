import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { formatCep, formatCpf, formatPhone } from '../../core/utils/br-format';

export type InputMask = 'cep' | 'cpf' | 'phone';

const FORMATTERS: Record<InputMask, (value: string) => string> = {
  cep: formatCep,
  cpf: formatCpf,
  phone: formatPhone,
};

/**
 * Máscara no próprio input: `<input formControlName="cpf" bnMask="cpf">`.
 * O form guarda o valor formatado; cada service tira a máscara
 * (`onlyDigits`) antes de mandar para a API.
 */
@Directive({ selector: 'input[bnMask]' })
export class InputMaskDirective {
  readonly bnMask = input.required<InputMask>();

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly control = inject(NgControl, { optional: true, self: true });

  @HostListener('input')
  protected onInput(): void {
    const formatted = FORMATTERS[this.bnMask()](this.el.nativeElement.value);
    this.el.nativeElement.value = formatted;
    this.control?.control?.setValue(formatted, { emitEvent: true });
  }
}
