import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Item } from '../../models/items';
import { ItemsService } from '../../services/items.service';
import { RouterLink } from '@angular/router';
import { OutfitsService } from '../../services/outfits.service';
import { Outfit } from '../../models/outfits';

@Component({
  selector: 'app-favorites',
  imports: [FormsModule, RouterLink],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent implements OnInit {
  items: Item[] = [];
  outfits: Outfit[] = [];
  isLoading = true;
  errorMessage = '';
  search = '';
  sortOrder: 'newest' | 'oldest' = 'newest';

  private readonly pendingFavoriteIds = new Set<number>();

  constructor(private readonly itemsService: ItemsService, private readonly outfitsService: OutfitsService) { }

  ngOnInit(): void {
    this.loadItems();
    this.loadOutfits();
  }

  get favorite(): number{
    return (this.favoriteItems.length + this.favoriteOutfits.length)
  }

  get favoriteItems(): Item[] {
    return this.items.filter((item) => item.favorite);
  }

  get favoriteOutfits(): Outfit[] {
    return this.outfits.filter((Outfit) => Outfit.favorite);
  }

  get filteredFavoriteItems(): Item[] {
    const query = this.search.trim().toLowerCase();

    return this.favoriteItems
      .filter((item) => {
        const searchableText = [
          item.type,
          item.category,
          item.notes ?? '',
          ...item.color,
        ]
          .join(' ')
          .toLowerCase();

        return !query || searchableText.includes(query);
      })
      .sort((a, b) => {
        const difference = this.getTimestamp(b) - this.getTimestamp(a);
        return this.sortOrder === 'newest' ? difference : -difference;
      });
  }

  toggleFavorite(item: Item): void {
    if (this.pendingFavoriteIds.has(item.id)) return;

    const previousValue = item.favorite;
    const nextValue = !previousValue;

    this.errorMessage = '';
    this.pendingFavoriteIds.add(item.id);
    item.favorite = nextValue;

    this.itemsService.putItem(item.id, { favorite: nextValue }).subscribe({
      next: (updatedItem) => {
        item.favorite = updatedItem.favorite ?? nextValue;
        this.pendingFavoriteIds.delete(item.id);
      },
      error: (error: unknown) => {
        item.favorite = previousValue;
        this.pendingFavoriteIds.delete(item.id);
        this.errorMessage =
          'No se pudo actualizar el favorito. Inténtalo de nuevo.';
        console.error('Error al actualizar favorito:', error);
      },
    });
  }

  toggleFavoriteOutfit(outfit: Outfit) {
    const nextValue = !outfit.favorite
    outfit.favorite = nextValue;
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

  private loadItems(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.itemsService.getItems().subscribe({
      next: (items) => {
        this.items = items;
        this.isLoading = false;
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.errorMessage =
          'No se pudieron cargar tus favoritos. Inténtalo de nuevo.';
        console.error('Error al cargar favoritos:', error);
      },
    });
  }

  private loadOutfits(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.outfitsService.getOutfits().subscribe({
      next: (outfit) => {
        this.outfits = outfit;
        this.isLoading = false;
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.errorMessage =
          'No se pudieron cargar tus favoritos. Inténtalo de nuevo.';
        console.error('Error al cargar favoritos:', error);
      },
    });
  }

  private getTimestamp(item: Item): number {
    const timestamp = item.createdAt ? Date.parse(item.createdAt) : 0;
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }
}
