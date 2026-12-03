import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Item } from '../../models/items';
import { ItemsService } from '../../services/items.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-favorites',
  imports: [FormsModule, RouterLink],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  items: Item[] = [];
  isLoading = true;
  errorMessage = '';
  search = '';
  sortOrder: 'newest' | 'oldest' = 'newest';

  private readonly pendingFavoriteIds = new Set<number>();

  constructor(private readonly itemsService: ItemsService) {}

  ngOnInit(): void {
    this.loadItems();
  }

  get favoriteItems(): Item[] {
    return this.items.filter((item) => item.favorite);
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

  isFavoritePending(itemId: number): boolean {
    return this.pendingFavoriteIds.has(itemId);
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

  private getTimestamp(item: Item): number {
    const timestamp = item.createdAt ? Date.parse(item.createdAt) : 0;
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }
}
