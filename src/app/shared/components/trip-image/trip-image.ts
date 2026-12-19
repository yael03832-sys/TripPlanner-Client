import { Component, computed, input, signal } from '@angular/core';

/** צבעי נוף לתמונת ברירת מחדל. כל טיול מקבל נוף לפי המספר שלו. */
const PALETTES = [
  { sky: '#cfe6ea', sun: '#f2b33d', far: '#8db7b8', mid: '#4f8a8b', near: '#1e5f6b' }, // ים
  { sky: '#f4e3c3', sun: '#e98a3c', far: '#d9b27c', mid: '#b98550', near: '#7a5236' }, // מדבר
  { sky: '#ddebd3', sun: '#f6d365', far: '#a8c79b', mid: '#6e9f6a', near: '#3f6b47' }, // יער
  { sky: '#e3e3f0', sun: '#f1b7a0', far: '#b5b6d6', mid: '#7c7fb0', near: '#4a4c80' }, // בין ערביים
];

/**
 * תמונת טיול. אם אין כתובת תמונה (או שהיא לא נטענה), מציגה נוף מצויר.
 */
@Component({
  selector: 'app-trip-image',
  templateUrl: './trip-image.html',
  styleUrl: './trip-image.css',
})
export class TripImage {
  readonly src = input<string | null>(null);
  readonly seed = input(0);
  readonly alt = input('');

  protected readonly failed = signal(false);
  protected readonly palette = computed(() => PALETTES[Math.abs(this.seed()) % PALETTES.length]);
}
