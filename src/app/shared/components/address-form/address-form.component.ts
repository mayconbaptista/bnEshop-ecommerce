import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { InputMaskDirective } from '../../directives/input-mask.directive';
import { AddressFormGroup } from './address-form';

/**
 * Campos de endereço. Apresentacional: quem cria, valida no envio e lê o form
 * é o container (checkout ou "Endereços").
 */
@Component({
  selector: 'app-address-form',
  imports: [ReactiveFormsModule, InputMaskDirective],
  templateUrl: './address-form.component.html',
})
export class AddressFormComponent {
  readonly form = input.required<AddressFormGroup>();
  /** O apelido (Casa, Trabalho) só faz sentido na área do cliente. */
  readonly showNickname = input(false);

  protected invalid(name: keyof AddressFormGroup['controls']): boolean {
    const control = this.form().controls[name];
    return control.invalid && control.touched;
  }
}
