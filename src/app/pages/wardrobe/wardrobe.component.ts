import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ItemsService } from '../../services/items.service';
import { Item } from '../../models/items';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  ITEM_COLORS,
  ITEM_SEASONS,
  ITEM_STYLES,
  ITEM_TYPES,
  WARDROBE_CATEGORY_TABS,
} from '../../models/item-options';

@Component({
  selector: 'app-wardrobe',
  imports: [RouterLink, FormsModule],
  templateUrl: './wardrobe.component.html',
  styleUrl: './wardrobe.component.css',
})
export class WardrobeComponent {
  constructor(
    private readonly itemsService: ItemsService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  items: Item[] = [];
  isLoading = false;
  errorMessage = '';
  IsError: boolean = false;
  openMenuId: number | null = null;

  readonly types = ITEM_TYPES;
  readonly colors = ITEM_COLORS;
  readonly seasons = ITEM_SEASONS;
  readonly styles = ITEM_STYLES;
  readonly categoryTabs = WARDROBE_CATEGORY_TABS;

  search = '';
  filterType = '';
  filterColor = '';
  filterSeason = '';
  filterStyle = '';
  selectedCategoryId: string = 'all';

  ngOnInit(): void {
    this.getItems();
    const session = this.authService.getSession();
  }

  onClick(id: number) {
    this.openMenuId = null;
    this.router.navigate(['/wardrobe/item', id]);
  }

  onOption(id: number) {
    if (this.openMenuId === id) {
      this.openMenuId = null;
    } else {
      this.openMenuId = id;
    }
  }

  deleteItem(id: number) {
    if (confirm('¿Estás seguro de que quieres eliminar esta prenda?')) {
      this.itemsService.deleteItem(id).subscribe({
        next: () => {
          this.openMenuId = null;
          console.log('Prenda eliminada');
          this.getItems();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          alert('No se pudo eliminar la prenda');
        },
      });
    }
  }

  getItems() {
    this.itemsService.getItems().subscribe({
      next: (data) => {
        console.log(data);

        this.items = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar las prendas:', err);
        this.errorMessage = 'No se pudieron cargar tus prendas.';
        this.isLoading = false;
      },
    });
  }

  get filteredItems(): Item[] {
    const q = this.search.trim().toLowerCase();

    const filtered = this.items.filter((item) => {
      const matchesSearch =
        !q ||
        item.type.toLowerCase().includes(q) ||
        (item.notes ?? '').toLowerCase().includes(q);

      const matchesType = !this.filterType || item.type === this.filterType;
      const matchesColor =
        !this.filterColor || item.color.includes(this.filterColor);
      const matchesSeason =
        !this.filterSeason || item.season.includes(this.filterSeason);
      const matchesStyle =
        !this.filterStyle || item.style.includes(this.filterStyle);

      const tab = this.categoryTabs.find((t) => t.id === this.selectedCategoryId);
      const matchesCategory =
        !tab || tab.types === null || (tab.types as readonly string[]).includes(item.type);

      return (
        matchesSearch &&
        matchesType &&
        matchesColor &&
        matchesSeason &&
        matchesStyle &&
        matchesCategory
      );
    });

    return filtered.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  getCategoryCount(tabId: string): number {
    const tab = this.categoryTabs.find((t) => t.id === tabId);
    if (!tab || tab.types === null) return this.items.length;
    return this.items.filter((item) =>
    (tab.types as readonly string[]).includes(item.type),
    ).length;
  }

  toggleFavorite(item: Item): void {
    const nextValue = !item.favorite;

    item.favorite = nextValue;

    this.itemsService.putItem(item.id, { favorite: nextValue }).subscribe({
      next: (updated) => {
        item.favorite = updated.favorite ?? nextValue;
      },
      error: () => {
        item.favorite = !nextValue;
        alert('No se pudo actualizar el favorito');
      },
    });
  }

}
