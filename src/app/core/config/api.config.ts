
/**
 * כתובות השרת (C# ASP.NET Core).
 * כל הכתובות במקום אחד: אם משנים פורט או נתיב בשרת, משנים רק כאן.
 *
 * שימי לב: הנתיבים בשרת שלנו הם /login ו-/users.
 */
export const API_URL = 'http://localhost:5100';

export const ENDPOINTS = {
  login: `${API_URL}/login`,       // POST - התחברות
  register: `${API_URL}/users`,    // POST - הרשמה
  trips: `${API_URL}/trips`,       // GET, GET /:id, POST, PUT /:id, DELETE /:id
  bookings: `${API_URL}/bookings`, // GET, POST, DELETE /:id
} as const;

