const MONTHS = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];

export function dayOf(date: string): number {
  return new Date(date).getDate();
}

export function monthOf(date: string): string {
  return MONTHS[new Date(date).getMonth()];
}

/** תאריך בפורמט yyyy-MM-dd לפי השעון המקומי (הפורמט שבו עובד input מסוג date). */
export function toDateInput(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayString(): string {
  return toDateInput(new Date());
}

export function tomorrowString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateInput(tomorrow);
}
