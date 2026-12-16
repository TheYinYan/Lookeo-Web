import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ItemsService } from '../../services/items.service';
import { ProfileService } from '../../services/profile.service';
import { FormsModule } from '@angular/forms';
import { Item } from '../../models/items';
import { OutfitsService } from '../../services/outfits.service';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, FormsModule],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly itemsService = inject(ItemsService);
  private readonly outfitsService = inject(OutfitsService);
  private readonly profileService = inject(ProfileService);

  userName = 'Usuario';
  userId: number | null = null;
  userEmail = '';
  locationLabel = 'Málaga, España';
  locationShort = 'Málaga';
  avatarUrl: string | null = null;
  itemsCount = 0;
  outfitsCount = 0;
  isLoading = false;
  isEditing = false;
  isSaving = false;
  editName = '';
  editEmail = '';
  errorMessage = '';
  isUploadingAvatar = false;
  habitualStyle: 'casual' | 'formal' | 'deportivo' = 'casual';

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
    this.loadOutfitsCount();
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
        localStorage.setItem('user', JSON.stringify(user));
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el perfil';
        this.isLoading = false;
      },
    });
  }

  private loadItemsCount(): void {
    this.itemsService.getItems().subscribe({
      next: (items) => {
        this.itemsCount = items.length;
        this.habitualStyle = this.computeHabitualStyle(items);
      },
      error: () => {
        this.itemsCount = 0;
        this.habitualStyle = 'casual';
      },
    });
  }

  private loadOutfitsCount(): void {
    this.outfitsService.getOutfits().subscribe({
      next: (outfits) => {
        this.outfitsCount = outfits.length;
      },
      error: () => {
        this.outfitsCount = 0;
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

  startEdit(): void {
    this.editName = this.userName;
    this.editEmail = this.userEmail;
    this.errorMessage = '';
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.errorMessage = '';
  }

  saveEdit(): void {
    if (!this.userId) {
      this.errorMessage = "No hay sesión activa";
      return;
    }

    const name = this.editName.trim();
    const email = this.editEmail.trim();

    if (!name || !email) {
      this.errorMessage = "Nombre y email son obligatorios";
      return;
    }

    this.errorMessage = '';
    this.isSaving = true;

    this.profileService
      .updateProfile(this.userId, { name, email })
      .subscribe({
        next: (user) => {
          this.userName = user.name;
          this.userEmail = user.email;
          this.isEditing = false;
          this.isSaving = false;

          const session = this.authService.getSession();
          if (session) {
            this.authService.saveSession({
              ...session,
              user: {
                ...session.user,
                name: user.name,
                email: user.email,
                imageUrl: user.imageUrl ?? session.user.imageUrl ?? null,
              },
            });
          }
        },
        error: () => {
          this.isSaving = false;
          this.errorMessage = "No se pudo guardar el perfil";
        },
      });
  }

  private computeHabitualStyle(
    items: Item[]
  ): 'casual' | 'formal' | 'deportivo' {
    const favorites = items.filter((item) => item.favorite);
    if (favorites.length === 0) return 'casual';

    const counts = { casual: 0, formal: 0, deportivo: 0 };

    for (const item of favorites) {
      for (const raw of item.style) {
        const key = raw.toLowerCase();
        if (key === 'casual' || key === 'formal' || key === 'deportivo') {
          counts[key]++;
        }
      }
    }

    let winner: 'casual' | 'formal' | 'deportivo' = 'casual';
    let max = -1;
    for (const style of ['casual', 'formal', 'deportivo'] as const) {
      if (counts[style] > max) {
        max = counts[style];
        winner = style;
      }
    }
    return winner;
  }

  get styleDescription(): string {
    switch (this.habitualStyle) {
      case 'casual':
        return 'Cómodo, sencillo y muy tuyo.';
      case 'formal':
        return 'Pulido, limpio y con intención.';
      case 'deportivo':
        return 'Activo, práctico y listo para moverte.';
      default: {
        const _exhaustive: never = this.habitualStyle;
        return _exhaustive;
      }
    }
  }

}
