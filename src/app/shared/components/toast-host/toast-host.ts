import { Component, inject } from '@angular/core';

import { ToastService } from '../../../core/services/toast.service';

/** מציג את ההודעות הקופצות. מוצב פעם אחת ב-App. */
@Component({
  selector: 'app-toast-host',
  templateUrl: './toast-host.html',
  styleUrl: './toast-host.css',
})
export class ToastHost {
  protected readonly toastService = inject(ToastService);
}
