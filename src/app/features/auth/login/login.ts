import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { AuthLayout } from '../../../shared/components/auth-layout/auth-layout';
import { validationMessage } from '../../../shared/utils/form.utils';

/** עמוד כניסה: שם משתמש וסיסמה. כניסה מוצלחת מעבירה ל-/home. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly loading = signal(false);
  protected readonly errorText = signal('');

  protected readonly form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected error(name: 'username' | 'password'): string {
    return validationMessage(this.form.controls[name]);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.loading.set(true);
    this.errorText.set('');

    this.auth.login({ name: username, password }).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => {
        // כניסה כושלת: נשארים בעמוד ומציגים הודעה
        this.loading.set(false);
        this.errorText.set(getErrorMessage(err));
      },
    });
  }
}
