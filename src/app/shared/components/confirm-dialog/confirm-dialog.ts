import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

/**
 * חלון אישור ("האם אתה בטוח?") עם כפתורי ביטול ואישור.
 * ההורה מציג אותו עם @if ומחליט מה קורה ב-confirmed וב-cancelled.
 */
@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
  host: { '(document:keydown.escape)': 'cancelled.emit()' },
})
export class ConfirmDialog {
  readonly title = input('האם אתה בטוח?');
  readonly message = input('');
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly cancelButton = viewChild<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    // הפוקוס מתחיל על "ביטול" - הברירת מחדל הבטוחה
    afterNextRender(() => this.cancelButton()?.nativeElement.focus());
  }
}
