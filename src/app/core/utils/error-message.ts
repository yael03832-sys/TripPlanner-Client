import { HttpErrorResponse } from '@angular/common/http';

/**
 * הופכת שגיאה של HTTP להודעה שאפשר להציג למשתמש.
 * השרת מחזיר שגיאות בשני פורמטים:
 *   1. { message: "..." }                 - שגיאות שהשרת כתב בעצמו
 *   2. { errors: { Field: ["..."] } }     - שגיאות ולידציה אוטומטיות של ASP.NET
 */
export function getErrorMessage(error: unknown, fallback = 'אירעה שגיאה, נסו שוב'): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  // סטטוס 0 = הבקשה לא הגיעה לשרת בכלל (השרת כבוי או כתובת שגויה)
  if (error.status === 0) {
    return 'אי אפשר להתחבר לשרת. ודאו שהשרת פועל';
  }

  const body = error.error;
  if (body?.message) {
    return body.message;
  }
  if (body?.errors) {
    const firstField = Object.values(body.errors)[0] as string[] | undefined;
    if (firstField?.length) {
      return firstField[0];
    }
  }
  return fallback;
}
