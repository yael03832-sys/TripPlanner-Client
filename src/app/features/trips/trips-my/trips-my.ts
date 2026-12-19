import { Component, computed, inject, signal } from '@angular/core';

import { EMPTY_FILTER, TripFilter } from '../../../core/models/trip.model';
import { AuthService } from '../../../core/services/auth.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { TripCard } from '../../../shared/components/trip-card/trip-card';
import { TripFilters } from '../../../shared/components/trip-filters/trip-filters';
import { bookingToCard } from '../../../shared/models/trip-card.model';
import { applyTripFilter } from '../../../shared/utils/trip-list.utils';

const PAGE_SIZE = 6;

/**
 * עמוד My Trips: הטיולים שהמשתמש נרשם אליהם, באותו פורמט של All Trips
 * (אותו כרטיס ואותו סרגל סינון ומיון).
 * ההרשמות של משתמש אחד הן רשימה קטנה שמגיעה בבת אחת מהשרת,
 * ולכן הסינון והמיון כאן נעשים בדפדפן, וההצגה היא בשלבים ("הצג עוד").
 */
@Component({
  selector: 'app-trips-my',
  imports: [TripCard, TripFilters],
  templateUrl: './trips-my.html',
  styleUrl: './trips-my.css',
})
export class TripsMy {
  private readonly auth = inject(AuthService);
  private readonly bookingsApi = inject(BookingsService);

  protected readonly loading = signal(true);
  protected readonly errorText = signal('');

  private readonly filter = signal<TripFilter>({ ...EMPTY_FILTER });
  protected readonly visibleCount = signal(PAGE_SIZE);

  /** כל ההרשמות, אחרי סינון ומיון */
  protected readonly filtered = computed(() =>
    applyTripFilter(this.bookingsApi.bookings().map(bookingToCard), this.filter()),
  );
  /** החלק שמוצג כרגע */
  protected readonly visible = computed(() => this.filtered().slice(0, this.visibleCount()));
  protected readonly hasAny = computed(() => this.bookingsApi.bookings().length > 0);

  constructor() {
    this.load();
  }

  protected load(): void {
    const user = this.auth.user();
    if (!user) return;

    this.loading.set(true);
    this.errorText.set('');
    this.bookingsApi.load(user.id).subscribe({
      next: () => this.loading.set(false),
      error: (err) => {
        this.errorText.set(getErrorMessage(err, 'לא הצלחנו לטעון את ההרשמות'));
        this.loading.set(false);
      },
    });
  }

  protected onFilterChange(filter: TripFilter): void {
    this.filter.set(filter);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }
}
