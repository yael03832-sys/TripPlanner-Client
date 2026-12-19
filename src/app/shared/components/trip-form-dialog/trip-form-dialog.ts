import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import { TAGS } from '../../../core/config/tags';
import { Trip, TripSave } from '../../../core/models/trip.model';
import { TripsService } from '../../../core/services/trips.service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { todayString, tomorrowString } from '../../utils/date.utils';
import { validationMessage } from '../../utils/form.utils';

/** הטיול חייב להיות מחר או אחרי (השרת דורש תאריך עתידי). */
function futureDate(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  return value && value <= todayString() ? { pastDate: true } : null;
}

/**
 * טופס הוספה / עריכה של טיול (לאדמין).
 * אם התקבל trip - זו עריכה, אחרת - הוספה.
 * הטופס שולח את הבקשה לשרת בעצמו, כדי שאפשר יהיה להציג בתוכו שגיאות מהשרת.
 */
@Component({
  selector: 'app-trip-form-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './trip-form-dialog.html',
  styleUrl: './trip-form-dialog.css',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class TripFormDialog implements OnInit {
  readonly trip = input<Trip | null>(null);

  readonly saved = output<Trip>();
  readonly closed = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly tripsApi = inject(TripsService);

  protected readonly allTags = TAGS;
  protected readonly minDate = tomorrowString();
  protected readonly isEdit = computed(() => this.trip() !== null);
  protected readonly saving = signal(false);
  protected readonly serverError = signal('');
  protected readonly selectedTags = signal<number[]>([]);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    destination: ['', [Validators.required, Validators.maxLength(100)]],
    date: ['', [Validators.required, futureDate]],
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(100000)]),
    maxPeople: this.fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.max(500)]),
    imageUrl: ['', [Validators.maxLength(500)]],
    description: ['', [Validators.maxLength(1000)]],
  });

  /** ה-input מגיע רק אחרי יצירת הקומפוננטה, ולכן ממלאים את הטופס כאן */
  ngOnInit(): void {
    const trip = this.trip();
    if (!trip) {
      return;
    }
    this.form.patchValue({
      name: trip.name,
      destination: trip.destination,
      date: trip.date.slice(0, 10),
      price: trip.price,
      maxPeople: trip.maxPeople,
      imageUrl: trip.imageUrl ?? '',
      description: trip.description ?? '',
    });
    // השרת מחזיר שמות תגיות; ממירים אותם בחזרה למספרים
    this.selectedTags.set(this.allTags.filter((tag) => trip.tags.includes(tag.name)).map((tag) => tag.id));
  }

  protected error(name: string): string {
    return validationMessage(this.form.get(name), { pastDate: 'התאריך חייב להיות בעתיד' });
  }

  protected toggleTag(id: number): void {
    this.selectedTags.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const body: TripSave = {
      name: value.name.trim(),
      destination: value.destination.trim(),
      date: `${value.date}T00:00:00`,
      price: Number(value.price),
      maxPeople: Number(value.maxPeople),
      description: value.description.trim() || null,
      imageUrl: value.imageUrl.trim() || null,
      tagIds: this.selectedTags(),
    };

    const current = this.trip();
    const request$ = current ? this.tripsApi.update(current.id, body) : this.tripsApi.create(body);

    this.saving.set(true);
    this.serverError.set('');
    request$.subscribe({
      next: (trip) => {
        this.saving.set(false);
        this.saved.emit(trip);
      },
      error: (err) => {
        this.saving.set(false);
        this.serverError.set(getErrorMessage(err));
      },
    });
  }
}
