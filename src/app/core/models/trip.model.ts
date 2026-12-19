/** טיול כפי שהשרת מחזיר אותו. */
export interface Trip {
  id: number;
  name: string;
  destination: string;
  date: string;                 // תאריך בפורמט ISO, למשל "2027-03-20T00:00:00"
  price: number;                // מחיר לאדם
  maxPeople: number;
  description: string | null;
  imageUrl: string | null;
  registeredPeople: number;     // סך האנשים שרשומים לטיול (הזמנות פעילות)
  tags: string[];
  availableSeats: number;
  isPast: boolean;
}

/** מה שנשלח לשרת ביצירה ובעדכון של טיול. */
export interface TripSave {
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description: string | null;
  imageUrl: string | null;
  tagIds: number[];
}

export type SortBy = 'date' | 'price';
export type SortDir = 'asc' | 'desc';

/** כל אפשרויות הסינון והמיון של רשימת טיולים. */
export interface TripFilter {
  destination: string;
  fromDate: string;             // yyyy-MM-dd או ריק
  toDate: string;               // yyyy-MM-dd או ריק
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: SortBy;
  sortDir: SortDir;
}

export const EMPTY_FILTER: TripFilter = {
  destination: '',
  fromDate: '',
  toDate: '',
  minPrice: null,
  maxPrice: null,
  sortBy: 'date',
  sortDir: 'asc',
};
