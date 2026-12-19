import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { AuthLayout } from '../../../shared/components/auth-layout/auth-layout';
import { validationMessage } from '../../../shared/utils/form.utils';

/** בודקת ששדה הסיסמה ושדה אימות הסיסמה זהים (הבדיקה על הקבוצה כולה). */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const verify = group.get('verifyPassword')?.value;
  return password === verify ? null : { mismatch: true };
}

/**
 * עמוד הרשמה. הוולידציות לפי דף הדרישות:
 * - username: חובה, 3-20 תווים, אותיות באנגלית / ספרות / קו תחתון בלבד (בלי רווחים)
 * - password: חובה, לפחות 8 תווים, לפחות ספרה אחת ואות באנגלית אחת
 * - verify-password: זהה לסיסמה
 */
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly loading = signal(false);
  protected readonly errorText = signal('');

  protected readonly form = this.fb.group(
    {
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20),
          Validators.pattern(/^[A-Za-z0-9_]+$/), // אנגלית, ספרות וקו תחתון, בלי רווחים
        ],
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(50),
          Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/), // לפחות אות אחת וספרה אחת
        ],
      ],
      verifyPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  protected readonly usernameError = () =>
    validationMessage(this.form.controls.username, {
      pattern: 'אותיות באנגלית, ספרות וקו תחתון בלבד, בלי רווחים',
    });

  protected readonly passwordError = () =>
    validationMessage(this.form.controls.password, {
      pattern: 'הסיסמה חייבת לכלול לפחות ספרה אחת ואות באנגלית אחת',
    });

  protected verifyError(): string {
    const verify = this.form.controls.verifyPassword;
    if (verify.touched && this.form.hasError('mismatch') && verify.value) {
      return 'הסיסמאות אינן זהות';
    }
    return validationMessage(verify);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.loading.set(true);
    this.errorText.set('');

    this.auth.register({ name: username, password }).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => {
        // למשל: שם המשתמש כבר קיים. נשארים בעמוד ומציגים הודעה
        this.loading.set(false);
        this.errorText.set(getErrorMessage(err));
      },
    });
  }
}
