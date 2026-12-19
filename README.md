<div dir="rtl">

# Trip Planner – הלקוח (Angular)

אפליקציית Angular לניהול טיולים: צפייה ברשימת הטיולים, סינון ומיון, הרשמה לטיול וניהול ההרשמות שלי.
האפליקציה עובדת מול שרת ה-C# (ASP.NET Core Web API + Entity Framework) של אותו פרויקט.
אדמין יכול גם להוסיף, לערוך ולמחוק טיולים.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node-22.22.3%2B-339933?logo=nodedotjs&logoColor=white)
![Tests](https://img.shields.io/badge/tests-vitest-6E9F18)

---

## מה בתוך הפרויקט

| עמוד | כתובת | מה בו |
|---|---|---|
| Login | `/login` | טופס כניסה (username, password) |
| Register | `/register` | טופס הרשמה עם ולידציות ואימות סיסמה |
| Home | `/home` | עמוד מעטפת: כותרת עם שם המשתמש, כפתורי **All Trips / My Trips / Logout** ואזור תוכן משתנה |
| All Trips | `/home/trips-all` | כל הטיולים, סינון, מיון, טעינה בשלבים. לאדמין: הוספה, עריכה ומחיקה |
| Trip Details | `/home/details-trip/:id` | פרטי הטיול, הרשמה וביטול הרשמה |
| My Trips | `/home/trips-my` | הטיולים שנרשמתי אליהם, עם אותו סינון ומיון |

> העמודים הפנימיים נטענים בתוך עמוד ה-Home (`router-outlet`), ולכן הכתובות שלהם מתחילות ב-`/home`.

---

## איך מריצים

### 1. דרישות מוקדמות
- **Node.js 22.22.3 ומעלה** (בדיקה: `node -v`). להורדה: https://nodejs.org
- השרת של הפרויקט (C#) רץ על `http://localhost:5100`

### 2. מפעילים את השרת
בתיקיית `TripPlanner.Api` של השרת:

```bash
dotnet run
```

או `F5` / Run מתוך Visual Studio. כדי לוודא שהשרת חי, פותחים `http://localhost:5100/swagger`.
(אם עוד לא הרצת את ה-Migrations, ראי את `docs/05-Migrations.md` שבפרויקט השרת.)

### 3. מפעילים את הלקוח
בתיקיית הפרויקט הזאת:

```bash
npm install
npm start
```

ואז פותחים בדפדפן: **http://localhost:4200**

### משתמשים לדוגמה (מה-Seed של השרת)

| שם משתמש | סיסמה | תפקיד |
|---|---|---|
| `admin` | `Admin123` | אדמין (רואה הוספה / עריכה / מחיקה) |
| `yael` | `User1234` | משתמשת רגילה, עם הרשמות |
| `dana` | `User1234` | משתמשת רגילה, עם הרשמות |
| `noa` | `User1234` | משתמשת רגילה, בלי הרשמות |

> משתמש חדש שנרשם דרך עמוד Register חייב סיסמה של 8 תווים לפחות עם ספרה ואות באנגלית (דרישת המורה).
> משתמשי ה-Seed נכנסים כרגיל, כי ב-Login אין בדיקת פורמט.

---

## פקודות

| פקודה | מה היא עושה |
|---|---|
| `npm start` | שרת פיתוח על פורט 4200 |
| `npm run build` | בנייה לפרודקשן לתיקיית `dist/` |
| `npm test` | הרצת בדיקות היחידה |

---

## מבנה הקוד

הקוד מחולק לפי אחריות: מה שקשור לשרת ולמידע (`core`), רכיבים שחוזרים בכמה עמודים (`shared`), והעמודים עצמם (`features`).

```
src/app/
├── core/                      # מידע, שרת ומצב האפליקציה (בלי תצוגה)
│   ├── config/                #   api.config.ts (כתובות השרת), tags.ts
│   ├── models/                #   ממשקי TypeScript: User, Trip, Booking, ...
│   ├── services/              #   auth, trips, bookings, toast
│   ├── guards/                #   auth.guard.ts - חוסם כניסה בלי התחברות
│   ├── interceptors/          #   user-id.interceptor.ts - מוסיף X-User-Id לבקשות
│   └── utils/                 #   error-message.ts - הודעות שגיאה מהשרת
├── shared/                    # רכיבים וכלים משותפים
│   ├── components/            #   trip-card, trip-filters, trip-image,
│   │                          #   trip-form-dialog, confirm-dialog, auth-layout, toast-host
│   ├── models/                #   trip-card.model.ts
│   └── utils/                 #   date, form, trip-list (סינון ומיון)
├── features/                  # העמודים
│   ├── auth/login, auth/register
│   ├── home/                  #   עמוד המעטפת
│   └── trips/trips-all, trips-my, trip-details
├── app.routes.ts              # מפת הניווט (עם lazy loading)
└── app.config.ts              # הגדרות: router, HttpClient, interceptor
```

כלל אצבע: **קומפוננטה לא פונה ל-HTTP ישירות**. היא קוראת לשירות, והשירות מדבר עם השרת.
הסבר מפורט, זרימות ושאלות להגנה: [`docs/ארכיטקטורה-והסבר.md`](docs/ארכיטקטורה-והסבר.md).

---

## הקשר לשרת

| פעולה | בקשה לשרת |
|---|---|
| התחברות | `POST /login` |
| הרשמה | `POST /users` |
| רשימת טיולים (סינון, מיון, עימוד) | `GET /trips?page=&pageSize=&sortBy=&sortDir=&destination=&fromDate=&toDate=&minPrice=&maxPrice=` |
| פרטי טיול | `GET /trips/{id}` |
| הוספה / עדכון / מחיקה של טיול (אדמין) | `POST /trips`, `PUT /trips/{id}`, `DELETE /trips/{id}` עם הכותרת `X-User-Id` |
| ההרשמות שלי | `GET /bookings?userId={id}` |
| הרשמה לטיול | `POST /bookings` |
| ביטול הרשמה | `DELETE /bookings/{id}` |

בדף הדרישות הנתיבים כתובים כ-`auth/login` ו-`auth/register`. השרת שבנינו בפרויקט ה-C# משתמש ב-`/login` וב-`/users`,
ולכן הלקוח עובד מולם. כל הכתובות נמצאות במקום אחד: `src/app/core/config/api.config.ts`.

---

## בעיות נפוצות

| הבעיה | הפתרון |
|---|---|
| "אי אפשר להתחבר לשרת" | השרת לא רץ, או רץ על פורט אחר. בדקי `http://localhost:5100/swagger`. אם הפורט שונה, מעדכנים ב-`api.config.ts` |
| שגיאת CORS בקונסולה | הלקוח חייב לרוץ על `http://localhost:4200`. פורט אחר: מוסיפים אותו ב-`Program.cs` בשרת |
| `npm install` נכשל / שגיאת גרסה | בודקים `node -v` (נדרש 22.22.3 ומעלה) |
| רענון הדף מחזיר ל-Login | זה מכוון: לפי דף הדרישות אין שמירת התחברות (בלי LocalStorage) |
| הפונטים לא נטענים | הפונטים (Heebo, Secular One) נטענים מהאינטרנט. בלי חיבור האפליקציה עובדת עם פונט מערכת |

---

## העלאה ל-GitHub

```bash
git init
git add .
git commit -m "Trip Planner client (Angular)"
git branch -M main
git remote add origin https://github.com/<שם-המשתמש>/<שם-הריפו>.git
git push -u origin main
```

התיקיות `node_modules` ו-`dist` כבר מוחרגות ב-`.gitignore`.

---

## תיעוד נוסף

- [`docs/דרישות-המורה.md`](docs/דרישות-המורה.md) – כל דרישה מדף המורה, ובאיזה קובץ היא ממומשת
- [`docs/ארכיטקטורה-והסבר.md`](docs/ארכיטקטורה-והסבר.md) – חלוקת האחריות, זרימות מרכזיות ושאלות להגנה

</div>
