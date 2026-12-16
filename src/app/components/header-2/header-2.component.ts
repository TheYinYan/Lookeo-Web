import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header-2',
  imports: [RouterLink],
  templateUrl: './header-2.component.html',
})
export class Header2Component {
  private readonly authService = inject(AuthService);
  private readonly location = inject(Location);
  readonly router = inject(Router);

  goBack(): void {
    this.location.back();
  }

  checkRoute(url: string): boolean {
    return !isNaN(Number(url.split('/')[3])) || !isNaN(Number(url.split('/')[2]));
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/';
  }
}
