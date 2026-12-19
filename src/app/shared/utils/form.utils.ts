import { AbstractControl } from '@angular/forms';

/**
 * מחזירה הודעת שגיאה בעברית לשדה בטופס (או מחרוזת ריקה אם אין שגיאה).
 * שגיאה מוצגת רק אחרי שהמשתמש נגע בשדה (touched), כדי לא להפחיד אותו מראש.
 * `custom` מאפשר להחליף הודעה לשגיאה מסוימת, למשל { pattern: '...' }.
 */
export function validationMessage(
  control: AbstractControl | null,
  custom: Record<string, string> = {},
): string {
  if (!control || !control.touched || !control.errors) {
    return '';
  }
  const errors = control.errors;

  for (const key of Object.keys(errors)) {
    if (custom[key]) {
      return custom[key];
    }
  }
  if (errors['required']) return 'שדה חובה';
  if (errors['minlength']) return `לפחות ${errors['minlength'].requiredLength} תווים`;
  if (errors['maxlength']) return `עד ${errors['maxlength'].requiredLength} תווים`;
  if (errors['min']) return `הערך המינימלי הוא ${errors['min'].min}`;
  if (errors['max']) return `הערך המקסימלי הוא ${errors['max'].max}`;
  if (errors['pattern']) return 'הפורמט לא תקין';
  return 'הערך לא תקין';
}
