import { DatePipe, DecimalPipe, Location } from '@angular/common';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormControl, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Trip } from '../../../core/models/trip.model';
import { AuthService } from '../../../core/services/auth.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { TripsService } from '../../../core/services/trips.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { TripImage } from '../../../shared/components/trip-image/trip-image';
import { dayOf, monthOf } from '../../../shared/utils/date.utils';

/** השרת מאפשר עד 10 אנשים בהרשמה אחת */
const MAX_PER_BOOKING = 10;

function wholeNumber(control: FormControl): ValidationErrors | null {
  return Number.isInteger(control.value) ? null : { integer: true };
}

/**
 * עמוד פרטי טיול (details-trip/:id).
 * מציג את פרטי הטיול ואזור הרשמה:
 *  - לא רשום: שדה מספר אנשים וכפתור "הרשם"
 *  - רשום: כפתור "בטל הרשמה"
 */
@Component({
  selector: 'app-trip-details',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe, TripImage],
  templateUrl: './trip-details.html',
  styleUrl: './trip-details.css',
})
export class TripDetails {
  /** ה-id מהכתובת (details-trip/:id). מגיע לכאן בזכות withComponentInputBinding */
  readonly id = input.required<string>();

  private readonly tripsApi = inject(TripsService);
  private readonly bookingsApi = inject(BookingsService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  protected readonly location = inject(Location);

  protected readonly trip = signal<Trip | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorText = signal('');

  protected readonly busy = signal(false);
  protected readonly actionError = signal('');

  protected readonly people = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1), wholeNumber],
  });

  /** ההרשמה של המשתמש המחובר לטיול הזה (או undefined אם הוא לא רשום) */
  protected readonly myBooking = computed(() => {
    const trip = this.trip();
    return trip ? this.bookingsApi.bookings().find((b) => b.tripId === trip.id) : undefined;
  });

  /** כמה אנשים אפשר לרשום: לכל היותר 10, ולא יותר מהמקומות שנשארו */
  protected readonly maxToRegister = computed(() =>
    Math.min(MAX_PER_BOOKING, this.trip()?.availableSeats ?? MAX_PER_BOOKING),
  );

  /** סכום לתשלום. פונקציה רגילה (ולא computed) כי ערך השדה אינו signal */
  protected total(): number {
    return (this.trip()?.price ?? 0) * (this.people.value || 0);
  }

  protected readonly dayOf = dayOf;
  protected readonly monthOf = monthOf;

  constructor() {
    // כשה-id בכתובת משתנה (או בכניסה הראשונה) טוענים את הטיול
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.load(id, true));
    });
  }

  /** טוענת את הטיול ואת ההרשמות של המשתמש (כדי לדעת אם הוא כבר רשום) */
  private load(id: number, showSpinner: boolean): void {
    const user = this.auth.user();
    if (!user) return;

    if (showSpinner) this.loading.set(true);
    this.errorText.set('');

    forkJoin({ trip: this.tripsApi.getById(id), bookings: this.bookingsApi.load(user.id) }).subscribe({
      next: ({ trip }) => {
        this.trip.set(trip);
        this.people.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(Math.max(1, Math.min(MAX_PER_BOOKING, trip.availableSeats))),
          wholeNumber,
        ]);
        this.people.updateValueAndValidity();
        this.loading.set(false);
      },
      error: (err) => {
        this.errorText.set(getErrorMessage(err, 'לא הצלחנו לטעון את הטיול'));
        this.loading.set(false);
      },
    });
  }

  protected peopleError(): string {
    const errors = this.people.errors;
    if (!this.people.touched || !errors) return '';
    if (errors['min'] || errors['required'] || errors['integer']) return 'יש להזין מספר שלם של אנשים (1 ומעלה)';
    if (errors['max']) return `אפשר להירשם עד ${errors['max'].max} אנשים`;
    return 'ערך לא תקין';
  }

  protected register(): void {
    const trip = this.trip();
    const user = this.auth.user();
    this.people.markAsTouched();
    if (!trip || !user || this.people.invalid) return;

    this.busy.set(true);
    this.actionError.set('');
    this.bookingsApi.register({ userId: user.id, tripId: trip.id, people: this.people.value }).subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success('ההרשמה בוצעה בהצלחה');
        this.load(trip.id, false);   // טוענים מחדש כדי לעדכן את מספר הנרשמים
      },
      error: (err) => {
        this.busy.set(false);
        this.actionError.set(getErrorMessage(err));
      },
    });
  }

  protected cancelRegistration(): void {
    const booking = this.myBooking();
    const trip = this.trip();
    if (!booking || !trip) return;

    this.busy.set(true);
    this.actionError.set('');
    this.bookingsApi.cancel(booking.id).subscribe({
      next: () => {
        this.busy.set(false);
        this.people.reset(1);
        this.toast.success('ההרשמה בוטלה');
        this.load(trip.id, false);
      },
      error: (err) => {
        this.busy.set(false);
        this.actionError.set(getErrorMessage(err));
      },
    });
  }
}
