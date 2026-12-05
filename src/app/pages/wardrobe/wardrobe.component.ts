import { NgClass } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ItemsService } from '../../services/items.service';
import { Item } from '../../models/items';
import {
  ITEM_CATEGORIES,
  ITEM_COLORS,
  ITEM_SEASONS,
  ITEM_STYLES,
  ITEM_TYPES_BY_CATEGORY,
  ItemCategory,
  WARDROBE_CATEGORY_TABS,
} from '../../models/item-options';

@Component({
  selector: 'app-wardrobe',
  imports: [RouterLink, FormsModule, NgClass],
  templateUrl: './wardrobe.component.html',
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

  readonly categories = ITEM_CATEGORIES;
  readonly colors = ITEM_COLORS;
  readonly seasons = ITEM_SEASONS;
  readonly styles = ITEM_STYLES;
  readonly categoryTabs = WARDROBE_CATEGORY_TABS;

  search = '';
  filterCategory = '';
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

  get availableFilterTypes(): readonly string[] {
    const category = this.filterCategory as ItemCategory | '';
    if (!category) return [];
    return ITEM_TYPES_BY_CATEGORY[category] ?? [];
  }

  onFilterCategoryChange(): void {
    this.filterType = '';
  }

  get filteredItems(): Item[] {
    const q = this.search.trim().toLowerCase();

    const filtered = this.items.filter((item) => {
      const matchesSearch =
        !q ||
        item.type.toLowerCase().includes(q) ||
        (item.notes ?? '').toLowerCase().includes(q);

      const matchesFilterCategory =
        !this.filterCategory || item.category === this.filterCategory;
      const matchesType =
        !this.filterType || item.type === this.filterType;
      const matchesColor =
        !this.filterColor || item.color.includes(this.filterColor);
      const matchesSeason =
        !this.filterSeason || item.season.includes(this.filterSeason);
      const matchesStyle =
        !this.filterStyle || item.style.includes(this.filterStyle);

      const tab = this.categoryTabs.find((t) => t.id === this.selectedCategoryId);
      const matchesCategory =
        !tab || tab.categories === null || (tab.categories as readonly string[]).includes(item.category);

      return (
        matchesSearch &&
        matchesFilterCategory &&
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
    if (!tab || tab.categories === null) return this.items.length;
    return this.items.filter((item) =>
    (tab.categories as readonly string[]).includes(item.category),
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
