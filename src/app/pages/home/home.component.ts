import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Item } from '../../models/items';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-home',
  imports: [DatePipe],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  constructor(private readonly authService: AuthService, private readonly profileService: ProfileService) { }

  items: Item[] = [];
  isLoading = false;
  errorMessage = '';

  today = new Date();
  userName = 'Usuario';

  ngOnInit(): void {
    const session = this.authService.getSession();
    if (!session?.user?.id) {
      this.errorMessage = 'No hay sesión activa';
      return;
    }

    this.userName = session.user.name;
     this.loadProfile(session.user.id);
  }

   private loadProfile(id: number): void  {
    this.isLoading = true;
    this.profileService.getProfile(id).subscribe({
      next: (user) => {
        this.userName = user.name;
        localStorage.setItem('user', JSON.stringify(user));
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el perfil';
        this.isLoading = false;
      },
    });
  }
}
