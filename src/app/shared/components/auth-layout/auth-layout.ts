import { Component, input } from '@angular/core';

/**
 * מסגרת משותפת לעמודי Login ו-Register:
 * בצד אחד נוף וכותרת, ובצד השני הטופס (ng-content).
 */
@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
})
export class AuthLayout {
  readonly heading = input.required<string>();
  readonly subheading = input('');
}
