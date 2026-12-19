import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { API_URL } from '../config/api.config';
import { AuthService } from '../services/auth.service';

/**
 * מוסיף לכל בקשה לשרת שלנו את הכותרת X-User-Id.
 * השרת משתמש בה כדי לוודא שפעולות ניהול (הוספה/עריכה/מחיקה של טיול) מתבצעות על ידי אדמין.
 * (אין טוקן, כך נקבע בדף הדרישות.)
 */
export const userIdInterceptor: HttpInterceptorFn = (request, next) => {
  const user = inject(AuthService).user();

  if (!user || !request.url.startsWith(API_URL)) {
    return next(request);
  }
  return next(request.clone({ setHeaders: { 'X-User-Id': String(user.id) } }));
};
