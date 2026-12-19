export type BookingStatus = 'Active' | 'Cancelled';

/** הזמנה (הרשמה לטיול) כפי שהשרת מחזיר אותה, כולל פרטי הטיול. */
export interface Booking {
  id: number;
  userId: number;
  tripId: number;
  tripName: string;
  destination: string;
  tripDate: string;
  tripPrice: number;
  imageUrl: string | null;
  tags: string[];
  people: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

/** מה שנשלח לשרת כדי להירשם לטיול. */
export interface CreateBooking {
  userId: number;
  tripId: number;
  people: number;
}
