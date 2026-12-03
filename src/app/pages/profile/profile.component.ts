import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ItemsService } from '../../services/items.service';

@Component({
  selector: 'app-profile',
  imports: [RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly itemsService = inject(ItemsService);

  userName = 'Usuario';
  locationLabel = 'Madrid, España';
  locationShort = 'Madrid';
  avatarUrl: string | null = null;
  itemsCount = 0;
  outfitsCount = 6;

  ngOnInit(): void {
    const session = this.authService.getSession();
    if (session?.user?.name) {
      this.userName = session.user.name;
    }

    this.itemsService.getItems().subscribe({
      next: (items) => {
        this.itemsCount = items.length;
      },
      error: () => {
        this.itemsCount = 0;
      },
    });
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/';
  }
}
