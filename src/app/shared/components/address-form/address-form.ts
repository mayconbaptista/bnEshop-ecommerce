import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { AddressDraft, CustomerAddress } from '../../../core/models/address';
import { formatCep } from '../../../core/utils/br-format';
import { cepValidator } from '../../../core/validators/br-validators';

export type AddressFormGroup = FormGroup<{
  [K in keyof AddressDraft]: FormControl<string>;
}>;

export const UF_PATTERN = /^[A-Za-z]{2}$/;

/** Fábrica do form: checkout e "Endereços" usam o mesmo formato e as mesmas regras. */
export function buildAddressForm(fb: NonNullableFormBuilder): AddressFormGroup {
  return fb.group({
    nickname: [''],
    recipient: ['', [Validators.required, Validators.maxLength(120)]],
    zipCode: ['', [Validators.required, cepValidator]],
    street: ['', [Validators.required, Validators.maxLength(120)]],
    number: ['', [Validators.required, Validators.maxLength(10)]],
    complement: ['', Validators.maxLength(60)],
    district: ['', [Validators.required, Validators.maxLength(60)]],
    city: ['', [Validators.required, Validators.maxLength(60)]],
    state: ['', [Validators.required, Validators.pattern(UF_PATTERN)]],
  });
}

export function readAddressForm(form: AddressFormGroup): AddressDraft {
  const value = form.getRawValue();
  return {
    ...value,
    nickname: value.nickname.trim(),
    recipient: value.recipient.trim(),
    state: value.state.toUpperCase(),
  };
}

export function fillAddressForm(form: AddressFormGroup, address: CustomerAddress | AddressDraft): void {
  form.reset({
    nickname: address.nickname,
    recipient: address.recipient,
    zipCode: formatCep(address.zipCode),
    street: address.street,
    number: address.number,
    complement: address.complement,
    district: address.district,
    city: address.city,
    state: address.state,
  });
}
