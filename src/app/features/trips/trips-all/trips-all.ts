import { Component, computed, inject, signal } from '@angular/core';

import { EMPTY_FILTER, Trip, TripFilter } from '../../../core/models/trip.model';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { TripsService } from '../../../core/services/trips.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { TripCard } from '../../../shared/components/trip-card/trip-card';
import { TripFilters } from '../../../shared/components/trip-filters/trip-filters';
import { TripFormDialog } from '../../../shared/components/trip-form-dialog/trip-form-dialog';
import { tripToCard } from '../../../shared/models/trip-card.model';

/** כמה טיולים מביאים מהשרת בכל פעם (טעינה בשלבים עם כפתור "הצג עוד"). */
const PAGE_SIZE = 6;

/**
 * עמוד All Trips: כל הטיולים במערכת, עם סינון, מיון וטעינה בשלבים.
 * אדמין יכול גם להוסיף, לערוך ולמחוק טיולים.
 */
@Component({
  selector: 'app-trips-all',
  imports: [TripCard, TripFilters, ConfirmDialog, TripFormDialog],
  templateUrl: './trips-all.html',
  styleUrl: './trips-all.css',
})
export class TripsAll {
  private readonly tripsApi = inject(TripsService);
  private readonly toast = inject(ToastService);
  protected readonly isAdmin = inject(AuthService).isAdmin;

  // ---- מצב הרשימה ----
  protected readonly trips = signal<Trip[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly loading = signal(false);
  protected readonly errorText = signal('');
  protected readonly cards = computed(() => this.trips().map(tripToCard));
  protected readonly hasMore = computed(() => this.trips().length < this.totalCount());

  private filter: TripFilter = { ...EMPTY_FILTER };
  private nextPage = 1;
  /** מספר "דור" של הרשימה. תשובה ישנה (אחרי שינוי סינון) מתעלמים ממנה */
  private generation = 0;

  // ---- מצב החלונות של האדמין ----
  protected readonly formOpen = signal(false);
  protected readonly editingTrip = signal<Trip | null>(null);
  protected readonly tripToDelete = signal<Trip | null>(null);
  protected readonly deleting = signal(false);
  protected readonly deleteMessage = computed(() => {
    const trip = this.tripToDelete();
    return trip ? `הטיול "${trip.name}" יימחק לצמיתות.` : '';
  });

  constructor() {
    this.reload();
  }

  protected onFilterChange(filter: TripFilter): void {
    this.filter = filter;
    this.reload();
  }

  /** מתחילה את הרשימה מההתחלה (עמוד 1) */
  protected reload(): void {
    this.generation++;
    this.trips.set([]);
    this.totalCount.set(0);
    this.nextPage = 1;
    this.loading.set(false);
    this.loadMore();
  }

  /** מביאה את העמוד הבא מהשרת ומוסיפה אותו לסוף הרשימה */
  protected loadMore(): void {
    if (this.loading()) {
      return;
    }
    const generation = this.generation;
    this.loading.set(true);
    this.errorText.set('');

    this.tripsApi.getPage(this.filter, this.nextPage, PAGE_SIZE).subscribe({
      next: (result) => {
        if (generation !== this.generation) return;
        this.trips.update((current) => [...current, ...result.items]);
        this.totalCount.set(result.totalCount);
        this.nextPage = result.page + 1;
        this.loading.set(false);
      },
      error: (err) => {
        if (generation !== this.generation) return;
        this.errorText.set(getErrorMessage(err, 'לא הצלחנו לטעון את הטיולים'));
        this.loading.set(false);
      },
    });
  }

  // ---- פעולות אדמין ----
  protected openAdd(): void {
    this.editingTrip.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(trip: Trip): void {
    this.editingTrip.set(trip);
    this.formOpen.set(true);
  }

  protected onSaved(): void {
    this.toast.success(this.editingTrip() ? 'הטיול עודכן' : 'הטיול נוסף');
    this.formOpen.set(false);
    this.reload();
  }

  protected confirmDelete(): void {
    const trip = this.tripToDelete();
    if (!trip) return;

    this.deleting.set(true);
    this.tripsApi.remove(trip.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.tripToDelete.set(null);
        this.toast.success('הטיול נמחק');
        this.reload();
      },
      error: (err) => {
        this.deleting.set(false);
        this.tripToDelete.set(null);
        this.toast.error(getErrorMessage(err));
      },
    });
  }
}
