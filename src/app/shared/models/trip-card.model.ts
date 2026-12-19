import { Booking } from '../../core/models/booking.model';
import { Trip } from '../../core/models/trip.model';

/**
 * הנתונים שכרטיס טיול צריך להציג.
 * גם טיול (בעמוד All Trips) וגם הרשמה (בעמוד My Trips) מומרים לצורה הזאת,
 * וכך כרטיס אחד משרת את שני העמודים.
 */
export interface TripCardData {
  id: number;               // מזהה הטיול (לא מזהה ההרשמה)
  name: string;
  destination: string;
  date: string;
  price: number;
  imageUrl: string | null;
  tags: string[];
  isPast: boolean;
  people?: number;          // רק ב-My Trips: כמה אנשים נרשמו
}

export function tripToCard(trip: Trip): TripCardData {
  return {
    id: trip.id,
    name: trip.name,
    destination: trip.destination,
    date: trip.date,
    price: trip.price,
    imageUrl: trip.imageUrl,
    tags: trip.tags,
    isPast: trip.isPast,
  };
}

export function bookingToCard(booking: Booking): TripCardData {
  return {
    id: booking.tripId,
    name: booking.tripName,
    destination: booking.destination,
    date: booking.tripDate,
    price: booking.tripPrice,
    imageUrl: booking.imageUrl,
    tags: booking.tags,
    isPast: new Date(booking.tripDate) < new Date(),
    people: booking.people,
  };
}
