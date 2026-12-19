import { TripFilter } from '../../core/models/trip.model';
import { TripCardData } from '../models/trip-card.model';

/**
 * סינון ומיון של רשימה שכבר נמצאת בזיכרון.
 * משמש בעמוד My Trips (ההרשמות של המשתמש הן רשימה קטנה שמגיעה בבת אחת מהשרת).
 * בעמוד All Trips הסינון נעשה בשרת, כי שם הרשימה גדולה.
 */
export function applyTripFilter(items: TripCardData[], filter: TripFilter): TripCardData[] {
  const destination = filter.destination.trim().toLowerCase();

  const filtered = items.filter((item) => {
    const day = item.date.slice(0, 10);   // yyyy-MM-dd

    if (destination && !item.destination.toLowerCase().includes(destination)) return false;
    if (filter.fromDate && day < filter.fromDate) return false;
    if (filter.toDate && day > filter.toDate) return false;
    if (filter.minPrice !== null && item.price < filter.minPrice) return false;
    if (filter.maxPrice !== null && item.price > filter.maxPrice) return false;
    return true;
  });

  const direction = filter.sortDir === 'asc' ? 1 : -1;
  return filtered.sort((a, b) => {
    const difference =
      filter.sortBy === 'price'
        ? a.price - b.price
        : new Date(a.date).getTime() - new Date(b.date).getTime();
    return difference !== 0 ? difference * direction : a.id - b.id;
  });
}
