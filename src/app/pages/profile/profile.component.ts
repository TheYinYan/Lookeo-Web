import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ItemsService } from '../../services/items.service';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-profile',
  imports: [RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly itemsService = inject(ItemsService);
  private readonly profileService = inject(ProfileService);

  userName = 'Usuario';
  userId: number | null = null;
  userEmail = '';
  locationLabel = 'Málaga, España';
  locationShort = 'Málaga';
  avatarUrl: string | null = null;
  itemsCount = 0;
  outfitsCount = 6;
  isLoading = false;
  errorMessage = '';
  isUploadingAvatar = false;

  ngOnInit(): void {
    const session = this.authService.getSession();
    if (!session?.user?.id) {
      this.errorMessage = 'No hay sesión activa';
      return;
    }

    this.userId = session.user.id;
    this.userName = session.user.name;
    this.userEmail = session.user.email;
    this.avatarUrl = session.user.imageUrl ?? null;

    this.loadProfile(session.user.id);
    this.loadItemsCount();
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/';
  }

  private loadProfile(id: number): void  {
    this.isLoading = true;
    this.profileService.getProfile(id).subscribe({
      next: (user) => {
        this.userName = user.name;
        this.userEmail = user.email;
        this.avatarUrl = user.imageUrl ?? null;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el perfil';
        this.isLoading = false;
      },
    });
  }

  private loadItemsCount(): void {
    // getItems ya filtra por el usuario del token; el id no hace falta
    this.itemsService.getItems().subscribe({
      next: (items) => {
        this.itemsCount = items.length;
      },
      error: () => {
        this.itemsCount = 0;
      },
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const okTypes = ['image/jpeg', 'image/png'];
    if (!okTypes.includes(file.type)) {
      this.errorMessage = 'Sólo se permiten JPG o PNG';
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'La imagen no puede superar 5 MB';
      input.value = '';
      return;
    }

    this.errorMessage = '';
    this.isUploadingAvatar = true;

    this.profileService.uploadAvatar(file).subscribe({
      next: (user) => {
        this.avatarUrl = user.imageUrl ?? null;
        this.userName = user.name;
        this.userEmail = user.email;
        this.isUploadingAvatar = false;

        // Actualiza la sesión para que la foto persista al recargar
        const session = this.authService.getSession();
        if (session) {
          this.authService.saveSession({
            ...session,
            user: {
              ...session.user,
              name: user.name,
              email: user.email,
              imageUrl: user.imageUrl ?? null,
            },
          });
        }

        input.value = '';
      },
      error: () => {
        this.isUploadingAvatar = false;
        this.errorMessage = 'No se pudo subir la foto de perfil';
        input.value = '';
      },
    });
  }

}
