import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isValidCpf, onlyDigits } from '../utils/br-format';

/** Campo vazio passa: obrigatoriedade é com o Validators.required. */
const isEmpty = (control: AbstractControl): boolean => !control.value;

export const cpfValidator: ValidatorFn = (control) =>
  isEmpty(control) || isValidCpf(control.value) ? null : { cpf: true };

export const cepValidator: ValidatorFn = (control) =>
  isEmpty(control) || onlyDigits(control.value).length === 8 ? null : { cep: true };

/**
 * Conta só os dígitos, então aceita a máscara "(11) 91234-5678". O regex
 * antigo (`^\+?\d{10,15}$`) recusava o número formatado.
 */
export const phoneValidator: ValidatorFn = (control) => {
  if (isEmpty(control)) return null;
  const length = onlyDigits(control.value).length;
  return length >= 10 && length <= 15 ? null : { phone: true };
};

/** Validador de grupo: marca `passwordMismatch` quando os dois campos diferem. */
export function matchFields(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const value = group.get(field)?.value;
    const confirm = group.get(confirmField)?.value;
    return confirm && value !== confirm ? { passwordMismatch: true } : null;
  };
}
