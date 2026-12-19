import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TripCardData } from '../../models/trip-card.model';
import { dayOf, monthOf } from '../../utils/date.utils';
import { TripImage } from '../trip-image/trip-image';

/**
 * כרטיס טיול אחד: תמונה, תאריך, שם, יעד, מחיר וכפתור צפייה.
 * עבור אדמין מציג גם כפתורי עריכה ומחיקה (מושבתים אם כבר יש נרשמים).
 * הכרטיס "טיפש": הוא רק מציג, וכל הפעולות עולות להורה דרך output.
 */
@Component({
  selector: 'app-trip-card',
  imports: [RouterLink, DecimalPipe, TripImage],
  templateUrl: './trip-card.html',
  styleUrl: './trip-card.css',
})
export class TripCard {
  readonly trip = input.required<TripCardData>();

  /** האם להציג כפתורי עריכה/מחיקה (אדמין בלבד) */
  readonly manageable = input(false);
  /** האם הטיול נעול לעריכה כי יש בו נרשמים */
  readonly locked = input(false);

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly dayOf = dayOf;
  protected readonly monthOf = monthOf;
}
