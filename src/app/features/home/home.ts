import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

/**
 * עמוד המעטפת (Layout): כותרת קבועה עם שם המשתמש וכפתורי הניווט,
 * ומתחתיה אזור תוכן משתנה (router-outlet) שבו נטענים העמודים הפנימיים.
 */
@Component({
  selector: 'app-home',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.auth.user;
  protected readonly isAdmin = this.auth.isAdmin;

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
