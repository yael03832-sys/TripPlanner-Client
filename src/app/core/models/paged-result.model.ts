/** תשובה של השרת לרשימה עם עימוד (טעינה בשלבים). */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
