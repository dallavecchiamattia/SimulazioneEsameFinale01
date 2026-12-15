import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Stessa regola del backend (RegisterDto in Back_End_Api/src/api/auth/auth.dto.ts):
// almeno 8 caratteri, 1 maiuscola, 1 minuscola, 1 numero e 1 carattere speciale.
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const passwordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string;
  return value && PASSWORD_PATTERN.test(value) ? null : { passwordPattern: true };
};

// Da applicare al FormGroup: conferma che password e conferma coincidano.
export const passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  return password && confirmPassword && password === confirmPassword ? null : { passwordsMismatch: true };
};
