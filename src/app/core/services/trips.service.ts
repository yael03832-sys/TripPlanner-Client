import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ENDPOINTS } from '../config/api.config';
import { PagedResult } from '../models/paged-result.model';
import { Trip, TripFilter, TripSave } from '../models/trip.model';

/** כל הקריאות לשרת בנושא טיולים. הקומפוננטות לא פונות ל-HTTP ישירות. */
@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly http = inject(HttpClient);

  /**
   * מביאה עמוד אחד של טיולים. הסינון, המיון והעימוד נעשים בשרת (במסד הנתונים),
   * כך שלא מורידים את כל הטיולים בבת אחת.
   */
  getPage(filter: TripFilter, page: number, pageSize: number): Observable<PagedResult<Trip>> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize)
      .set('sortBy', filter.sortBy)
      .set('sortDir', filter.sortDir);

    if (filter.destination.trim()) {
      params = params.set('destination', filter.destination.trim());
    }
    if (filter.fromDate) {
      params = params.set('fromDate', filter.fromDate);
    }
    if (filter.toDate) {
      // עד סוף היום, כדי שטיול שמתקיים בתאריך הסיום עצמו ייכלל
      params = params.set('toDate', `${filter.toDate}T23:59:59`);
    }
    if (filter.minPrice !== null) {
      params = params.set('minPrice', filter.minPrice);
    }
    if (filter.maxPrice !== null) {
      params = params.set('maxPrice', filter.maxPrice);
    }

    return this.http.get<PagedResult<Trip>>(ENDPOINTS.trips, { params });
  }

  getById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${ENDPOINTS.trips}/${id}`);
  }

  // יצירה, עדכון ומחיקה: רק אדמין. הכותרת X-User-Id מתווספת אוטומטית ב-interceptor
  create(trip: TripSave): Observable<Trip> {
    return this.http.post<Trip>(ENDPOINTS.trips, trip);
  }

  update(id: number, trip: TripSave): Observable<Trip> {
    return this.http.put<Trip>(`${ENDPOINTS.trips}/${id}`, trip);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${ENDPOINTS.trips}/${id}`);
  }
}
