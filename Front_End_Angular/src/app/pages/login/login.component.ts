import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../utils/api-error';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  protected fb = inject(FormBuilder);
  protected authSrv = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  loginForm = this.fb.group({
    username: ['', { validators: [Validators.required] }],
    password: ['', { validators: [Validators.required] }]
  });

  errorMessage = signal<string | null>(null);
  submitting = signal(false);
  registered = signal(false);

  ngOnInit() {
    this.registered.set(this.activatedRoute.snapshot.queryParamMap.get('registered') === '1');

    this.loginForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.errorMessage.set(null))
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { username, password } = this.loginForm.getRawValue();

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.authSrv.login(username!.trim(), password!)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          const dest = this.activatedRoute.snapshot.queryParams['dest'] || '/dashboard';
          this.router.navigateByUrl(dest);
        },
        error: err => this.errorMessage.set(
          err instanceof HttpErrorResponse && err.status === 401
            ? 'Email o password non corretti.'
            : getApiErrorMessage(err))
      });
  }
}
