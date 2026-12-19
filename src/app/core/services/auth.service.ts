import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { ENDPOINTS } from '../config/api.config';
import { Credentials, User } from '../models/user.model';

/**
 * שירות המשתמש המחובר.
 * לפי דף הדרישות אין צורך ב-LocalStorage, לכן המשתמש נשמר רק בזיכרון:
 * רענון הדף מנתק את המשתמש (וזה בסדר).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly currentUser = signal<User | null>(null);

  /** המשתמש המחובר (או null). קריאה בלבד מבחוץ. */
  readonly user = this.currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'Admin');

  login(credentials: Credentials): Observable<User> {
    return this.http
      .post<User>(ENDPOINTS.login, credentials)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  /** הרשמה מוצלחת מחברת את המשתמש מיד (כנדרש: מעבר לעמוד home). */
  register(credentials: Credentials): Observable<User> {
    return this.http
      .post<User>(ENDPOINTS.register, credentials)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  logout(): void {
    this.currentUser.set(null);
  }
}
