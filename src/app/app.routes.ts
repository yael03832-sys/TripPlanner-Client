import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

/**
 * מפת הניווט של האפליקציה.
 * home הוא עמוד מעטפת (Layout): העמודים הפנימיים נטענים בתוכו (router-outlet),
 * ולכן הכתובות שלהם מתחילות ב-/home.
 * כל העמודים נטענים בהתאמה (lazy loading): הקוד של עמוד יורד רק כשנכנסים אליו.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    title: 'כניסה | Trip Planner',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'הרשמה | Trip Planner',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
    children: [
      { path: '', redirectTo: 'trips-all', pathMatch: 'full' },
      {
        path: 'trips-all',
        title: 'All Trips | Trip Planner',
        loadComponent: () => import('./features/trips/trips-all/trips-all').then((m) => m.TripsAll),
      },
      {
        path: 'trips-my',
        title: 'My Trips | Trip Planner',
        loadComponent: () => import('./features/trips/trips-my/trips-my').then((m) => m.TripsMy),
      },
      {
        path: 'details-trip/:id',
        title: 'פרטי טיול | Trip Planner',
        loadComponent: () =>
          import('./features/trips/trip-details/trip-details').then((m) => m.TripDetails),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
