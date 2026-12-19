/**
 * התגיות הקיימות במסד הנתונים (לפי נתוני ה-Seed בשרת).
 * בשרת אין endpoint שמחזיר את רשימת התגיות, ולכן הרשימה כתובה כאן.
 * היא משמשת רק בטופס הוספה/עריכה של טיול (אדמין).
 */
export interface TagOption {
  id: number;
  name: string;
}

export const TAGS: TagOption[] = [
  { id: 1, name: 'משפחתי' },
  { id: 2, name: 'קשה' },
  { id: 3, name: 'נגיש' },
  { id: 4, name: 'טבע' },
];
