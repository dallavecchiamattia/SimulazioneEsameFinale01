import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { passwordValidator, passwordsMatchValidator } from '../../utils/password.validator';
import { getApiErrorBody, getApiErrorMessage, getApiValidationErrors } from '../../utils/api-error';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  protected fb = inject(FormBuilder);
  protected authSrv = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  registerForm = this.fb.group({
    firstName: ['', { validators: [Validators.required] }],
    lastName: ['', { validators: [Validators.required] }],
    username: ['', { validators: [Validators.required, Validators.email] }],
    picture: ['', { validators: [Validators.pattern(/^https?:\/\/\S+$/)] }],
    password: ['', { validators: [Validators.required, passwordValidator] }],
    confirmPassword: ['', { validators: [Validators.required] }]
  }, { validators: passwordsMatchValidator });

  errorMessage = signal<string | null>(null);
  submitting = signal(false);

  ngOnInit() {
    this.registerForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.errorMessage.set(null);
        this.clearServerErrors();
      })
  }

  register() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { username, password, firstName, lastName, picture } = this.registerForm.getRawValue();

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.clearServerErrors();

    this.authSrv.register({
      username: username!.trim(),
      password: password!,
      firstName: firstName!.trim(),
      lastName: lastName!.trim(),
      picture: picture?.trim() || undefined
    })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/login'], { queryParams: { registered: '1' } }),
        error: err => this.handleRegisterError(err)
      });
  }

  private handleRegisterError(err: unknown) {
    const fieldErrors = getApiValidationErrors(err);
    let hasFieldError = false;

    for (const [property, message] of Object.entries(fieldErrors)) {
      const control = this.registerForm.get(property);
      if (control) {
        control.setErrors({ ...(control.errors ?? {}), server: message });
        control.markAsTouched();
        hasFieldError = true;
      }
    }

    if (getApiErrorBody(err)?.error === 'UserExists') {
      const username = this.registerForm.get('username');
      username?.setErrors({ ...(username.errors ?? {}), server: 'Questa email è già registrata.' });
      username?.markAsTouched();
      hasFieldError = true;
    }

    if (!hasFieldError) {
      this.errorMessage.set(getApiErrorMessage(err));
    }
  }

  private clearServerErrors() {
    for (const control of Object.values(this.registerForm.controls)) {
      if (control.hasError('server')) {
        const errors = { ...(control.errors ?? {}) };
        delete errors['server'];
        control.setErrors(Object.keys(errors).length ? errors : null);
      }
    }
  }
}
