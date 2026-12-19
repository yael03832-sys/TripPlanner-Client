import { Component, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import { EMPTY_FILTER, SortBy, SortDir, TripFilter } from '../../../core/models/trip.model';

/**
 * סרגל סינון ומיון: יעד, תאריך, מחיר, ומיון לפי תאריך או מחיר.
 * משמש גם את All Trips וגם את My Trips, והוא רק מדווח על הבחירה (filterChange).
 * מי שמבצע בפועל את הסינון הוא העמוד.
 */
@Component({
  selector: 'app-trip-filters',
  imports: [ReactiveFormsModule],
  templateUrl: './trip-filters.html',
  styleUrl: './trip-filters.css',
})
export class TripFilters {
  readonly filterChange = output<TripFilter>();

  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly rangeError = signal('');

  protected readonly form = this.fb.group({
    destination: [EMPTY_FILTER.destination],
    fromDate: [EMPTY_FILTER.fromDate],
    toDate: [EMPTY_FILTER.toDate],
    minPrice: this.fb.control<number | null>(null),
    maxPrice: this.fb.control<number | null>(null),
    sortBy: this.fb.control<SortBy>('date'),
    sortDir: this.fb.control<SortDir>('asc'),
  });

  /** לחיצה על "סינון", Enter, או שינוי של אפשרות מיון */
  protected apply(): void {
    const value = this.form.getRawValue();

    if (value.minPrice !== null && value.maxPrice !== null && value.minPrice > value.maxPrice) {
      this.rangeError.set('המחיר המינימלי גדול מהמקסימלי');
      return;
    }
    if (value.fromDate && value.toDate && value.fromDate > value.toDate) {
      this.rangeError.set('תאריך ההתחלה מאוחר מתאריך הסיום');
      return;
    }

    this.rangeError.set('');
    this.filterChange.emit(value);
  }

  protected reset(): void {
    this.form.reset();
    this.rangeError.set('');
    this.filterChange.emit({ ...EMPTY_FILTER });
  }
}
