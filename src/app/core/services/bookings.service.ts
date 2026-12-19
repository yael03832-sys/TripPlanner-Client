import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';

import { ENDPOINTS } from '../config/api.config';
import { Booking, CreateBooking } from '../models/booking.model';

/**
 * ההרשמות של המשתמש המחובר.
 * הרשימה נשמרת ב-signal כדי ששני העמודים (My Trips ופרטי טיול) יראו אותה זהה.
 */
@Injectable({ providedIn: 'root' })
export class BookingsService {
  private readonly http = inject(HttpClient);

  private readonly activeBookings = signal<Booking[]>([]);

  /** רק הרשמות פעילות (הרשמות שבוטלו לא מוצגות). */
  readonly bookings = this.activeBookings.asReadonly();

  /** טוענת מהשרת את ההרשמות של המשתמש ומעדכנת את הרשימה. */
  load(userId: number): Observable<Booking[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<Booking[]>(ENDPOINTS.bookings, { params }).pipe(
      map((all) => all.filter((b) => b.status === 'Active')),
      tap((active) => this.activeBookings.set(active)),
    );
  }

  register(booking: CreateBooking): Observable<Booking> {
    return this.http.post<Booking>(ENDPOINTS.bookings, booking);
  }

  /** ביטול הרשמה. בשרת ההזמנה לא נמחקת אלא הופכת ל-Cancelled. */
  cancel(bookingId: number): Observable<unknown> {
    return this.http.delete(`${ENDPOINTS.bookings}/${bookingId}`);
  }
}
