import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OUTFITS_SEASONS, OUTFITS_STYLES, DEFAULT_OUTFITS_IMAGE_URL } from '../../models/outfits-options';
import { OutfitsService } from '../../services/outfits.service';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { Outfit } from '../../models/outfits';
import { NgClass } from '@angular/common';
@Component({
  selector: 'app-outfits',
  imports: [RouterLink,FormsModule, NgClass],
  templateUrl: './outfits.component.html',
})
export class OutfitsComponent {

  constructor(
    private readonly outfitsService: OutfitsService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  outfits: Outfit[] = [];
  imgUrl: string = DEFAULT_OUTFITS_IMAGE_URL;
  isLoading = false;
  errorMessage = '';
  IsError: boolean = false;
  openMenuId: number | null = null;

  readonly defaultImg = DEFAULT_OUTFITS_IMAGE_URL;
  readonly seasons =  OUTFITS_SEASONS;
  readonly styles = OUTFITS_STYLES;

  search = '';
  filterSeason = '';
  filterStyle = '';

  ngOnInit(): void {
    this.getOutfits();
    const session = this.authService.getSession();
  }

  getOutfits() {
    this.outfitsService.getOutfits().subscribe({
      next: (data) => {
        this.outfits = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching outfits:', error);
        this.errorMessage = 'Error fetching outfits. Please try again later.';
        this.errorMessage = 'No se pudieron cargar tus outfits.';
        this.isLoading = false;
      },
    });
  }

  onClick(id: number) {
    this.openMenuId = null;
    this.router.navigate(['/outfits', id]);
  }

  onOption(id: number) {
    if (this.openMenuId === id) {
      this.openMenuId = null;
    } else {
      this.openMenuId = id;
    }
  }

  deleteOutfit(id: number) {
    if (confirm('¿Estás seguro de que quieres eliminar este outfit?')) {
      this.outfitsService.deleteOutfit(id).subscribe({
        next: () => {
          this.openMenuId = null;
          console.log('Outfit eliminado');
          this.getOutfits();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          alert('No se pudo eliminar el outfit');
        },
      });
    }
  }

  toggleFavorite(outfit: Outfit) {
    const nextValue = !outfit.favorite
    outfit.favorite = nextValue
    this.outfitsService.putOutfit(outfit.id, {favorite:nextValue}).subscribe({
      next: (updated) => {
        outfit.favorite = updated.favorite ?? nextValue;
      },
      error: () => {
        outfit.favorite = !nextValue;
        alert('No se pudo actualizar el favorito');
      },
    });
  }

  get filteredOutfits(): Outfit[] {
      const q = this.search.trim().toLowerCase();

      const filtered = this.outfits.filter((outfit) => {
      const matchesSearch = !q || outfit.name.toLowerCase().includes(q) || (outfit.description ?? '').toLowerCase().includes(q);
       const matchesSeason =
        !this.filterSeason || outfit.season.includes(this.filterSeason);
      const matchesStyle =
        !this.filterStyle || outfit.style.includes(this.filterStyle);

      return matchesSearch && matchesSeason && matchesStyle;
    });

    return filtered.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }
}
