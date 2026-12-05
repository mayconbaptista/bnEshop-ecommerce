import { Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CustomerAddress } from '../../../../core/models/address';
import { formatCep } from '../../../../core/utils/br-format';
import { AddressFormComponent } from '../../../../shared/components/address-form/address-form.component';
import { AddressFormGroup } from '../../../../shared/components/address-form/address-form';
import { InputMaskDirective } from '../../../../shared/directives/input-mask.directive';

export type CustomerFormGroup = FormGroup<{
  fullName: FormControl<string>;
  cpf: FormControl<string>;
}>;

export const NEW_ADDRESS = 'new';

@Component({
  selector: 'app-address-step',
  imports: [ReactiveFormsModule, AddressFormComponent, InputMaskDirective],
  templateUrl: './address-step.component.html',
})
export class AddressStepComponent {
  readonly addresses = input.required<CustomerAddress[]>();
  readonly loading = input(false);
  readonly selected = input.required<string>();
  readonly addressForm = input.required<AddressFormGroup>();
  readonly customerForm = input.required<CustomerFormGroup>();
  readonly saveAddress = input.required<FormControl<boolean>>();
  readonly email = input('');

  readonly selectedChange = output<string>();

  protected readonly newAddress = NEW_ADDRESS;
  protected readonly formatCep = formatCep;

  protected invalid(name: 'fullName' | 'cpf'): boolean {
    const control = this.customerForm().controls[name];
    return control.invalid && control.touched;
  }
}
