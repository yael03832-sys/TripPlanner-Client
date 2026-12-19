import { EMPTY_FILTER } from '../../core/models/trip.model';
import { TripCardData } from '../models/trip-card.model';
import { applyTripFilter } from './trip-list.utils';

function trip(id: number, destination: string, date: string, price: number): TripCardData {
  return { id, name: `טיול ${id}`, destination, date, price, imageUrl: null, tags: [], isPast: false };
}

const items = [
  trip(1, 'גליל', '2027-03-20T00:00:00', 250),
  trip(2, 'ים המלח', '2027-04-10T00:00:00', 400),
  trip(3, 'עין גדי', '2027-05-05T00:00:00', 180),
];

describe('applyTripFilter', () => {
  it('ממיין לפי תאריך עולה כברירת מחדל', () => {
    const ids = applyTripFilter(items, EMPTY_FILTER).map((t) => t.id);
    expect(ids).toEqual([1, 2, 3]);
  });

  it('ממיין לפי מחיר יורד', () => {
    const ids = applyTripFilter(items, { ...EMPTY_FILTER, sortBy: 'price', sortDir: 'desc' }).map((t) => t.id);
    expect(ids).toEqual([2, 1, 3]);
  });

  it('מסנן לפי יעד (חלק מהשם)', () => {
    const ids = applyTripFilter(items, { ...EMPTY_FILTER, destination: 'ים' }).map((t) => t.id);
    expect(ids).toEqual([2]);
  });

  it('מסנן לפי טווח מחירים', () => {
    const ids = applyTripFilter(items, { ...EMPTY_FILTER, minPrice: 200, maxPrice: 300 }).map((t) => t.id);
    expect(ids).toEqual([1]);
  });

  it('מסנן לפי טווח תאריכים, כולל תאריך הסיום עצמו', () => {
    const ids = applyTripFilter(items, { ...EMPTY_FILTER, fromDate: '2027-04-01', toDate: '2027-05-05' }).map((t) => t.id);
    expect(ids).toEqual([2, 3]);
  });
});
