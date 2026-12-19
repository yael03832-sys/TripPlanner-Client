import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  type: 'success' | 'error';
  text: string;
}

/** הודעות קטנות שקופצות לכמה שניות (הצלחה / שגיאה). */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly list = signal<Toast[]>([]);

  readonly toasts = this.list.asReadonly();

  success(text: string): void {
    this.show('success', text);
  }

  error(text: string): void {
    this.show('error', text);
  }

  private show(type: Toast['type'], text: string): void {
    const toast: Toast = { id: this.nextId++, type, text };
    this.list.update((current) => [...current, toast]);
    setTimeout(() => this.dismiss(toast.id), 4000);
  }

  dismiss(id: number): void {
    this.list.update((current) => current.filter((t) => t.id !== id));
  }
}
