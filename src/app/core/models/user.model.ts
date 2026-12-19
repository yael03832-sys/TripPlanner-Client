export type UserRole = 'User' | 'Admin';

/** המשתמש כפי שהשרת מחזיר אותו (בלי סיסמה). */
export interface User {
  id: number;
  name: string;
  role: UserRole;
}

/** מה שנשלח לשרת בהתחברות ובהרשמה. */
export interface Credentials {
  name: string;
  password: string;
}
