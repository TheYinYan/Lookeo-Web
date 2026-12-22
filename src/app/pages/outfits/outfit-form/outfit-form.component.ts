import { Component, inject, input, OnInit } from '@angular/core';
import { OutfitsService } from '../../../services/outfits.service';
import { ItemsService } from '../../../services/items.service';
import { DEFAULT_OUTFITS_IMAGE_URL, OUTFITS_SEASONS, OUTFITS_STYLES } from '../../../models/outfits-options';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Item } from '../../../models/items';
import { ITEM_TYPES_BY_CATEGORY } from '../../../models/item-options';
import { CreateOutfitPayload } from '../../../models/outfits';

type CategoryKey = 'top' | 'bottom' | 'shoes' | 'accessories';

interface CategoryGroup {
  key: CategoryKey;
  label: string;
  items: Item[];
}

@Component({
  selector: 'app-outfit-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './outfit-form.component.html',
  styleUrl: './outfit-form.component.css',
})
export class OutfitFormComponent implements OnInit {
  mode = input.required<'create' | 'edit'>();
  outfitId = input<number | null>();

  private readonly fb = inject(FormBuilder);
  private readonly outfitsService = inject(OutfitsService);
  private readonly itemsService = inject(ItemsService);
  private readonly router = inject(Router);

  readonly seasons = OUTFITS_SEASONS;
  readonly styles = OUTFITS_STYLES;

  availableItems: Item[] = [];
  selectedByCategory: Record<CategoryKey, number | null> = {
    top: null,
    bottom: null,
    shoes: null,
    accessories: null,
  };

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  uploadError = '';
  previewUrl = DEFAULT_OUTFITS_IMAGE_URL;
  selectedFile: File | null = null;
  currentFavorite = false;
  pickerOpen = false;
  pickerCategory: CategoryKey | null = null;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(1)]],
    season: ['', Validators.required],
    style: ['', Validators.required],
    description: [''],
  });

  ngOnInit(): void {
    this.loadAvailableItems();
    if (this.isEditMode && this.outfitId() != null) {
      this.loadOutfit(this.outfitId()!);
    }
  }

  get isEditMode(): boolean {
    return this.mode() === 'edit';
  }

  get groupedItems(): CategoryGroup[] {
    return [
      {
        key: 'top',
        label: 'Parte superior',
        items: this.availableItems.filter((item) => this.categorize(item) === 'top'),
      },
      {
        key: 'bottom',
        label: 'Parte inferior',
        items: this.availableItems.filter((item) => this.categorize(item) === 'bottom'),
      },
      {
        key: 'shoes',
        label: 'Calzado',
        items: this.availableItems.filter((item) => this.categorize(item) === 'shoes'),
      },
      {
        key: 'accessories',
        label: 'Accesorios',
        items: this.availableItems.filter((item) => this.categorize(item) === 'accessories'),
      },
    ];
  }

  get selectedIds(): number[] {
    return Object.values(this.selectedByCategory).filter(
      (id): id is number => id != null
    );
  }

  getSelectedItem(key: CategoryKey): Item | null {
    const id = this.selectedByCategory[key];
    return this.availableItems.find((item) => item.id === id) ?? null;
  }

  private loadAvailableItems(): void {
    this.itemsService.getItems().subscribe({
      next: (items) => (this.availableItems = items),
      error: (err) => console.error('Error cargando prendas:', err),
    });
  }

  private loadOutfit(id: number): void {
    this.isLoading = true;
    this.outfitsService.getOutfit(id).subscribe({
      next: (data) => {
        this.form.patchValue({
          name: data.name,
          season: data.season[0] ?? '',
          style: data.style[0] ?? '',
          description: data.description ?? '',
        });

        for (const item of data.items) {
          const cat = this.categorize(item);
          if (cat) this.selectedByCategory[cat] = item.id;
        }

        this.previewUrl = data.imageUrl || DEFAULT_OUTFITS_IMAGE_URL;
        this.currentFavorite = data.favorite;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el outfit.';
        this.isLoading = false;
      },
    });
  }

  openPicker(key: CategoryKey): void {
  this.pickerCategory = key;
  this.pickerOpen = true;
  }

  closePicker(): void {
    this.pickerOpen = false;
    this.pickerCategory = null;
  }

  selectItem(key: CategoryKey, item: Item): void {
    this.selectedByCategory[key] = item.id;
    this.closePicker();
  }

  get pickerGroup(): CategoryGroup | null {
    return this.groupedItems.find(g => g.key === this.pickerCategory) ?? null;
  }

  private categorize(item: { type?: string; category?: string }): CategoryKey | null {
    const category = Object.entries(ITEM_TYPES_BY_CATEGORY).find(
      ([name, types]) =>
        name === item.category || types.some((type) => type === item.type),
    )?.[0];

    switch (category) {
      case 'Parte superior':
        return 'top';
      case 'Parte inferior':
        return 'bottom';
      case 'Calzado':
        return 'shoes';
      case 'Complementos':
        return 'accessories';
      default:
        return null;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const selectedItems = this.selectedIds
      .map((id) => this.availableItems.find((item) => item.id === id))
      .filter((item): item is Item => item != null);
    const validationError =
      this.outfitsService.validateComposition(selectedItems);

    if (validationError) {
      this.errorMessage = validationError;
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const data = this.buildPayload();
    const images = this.selectedFile ? [this.selectedFile] : [];
    const request$ = this.isEditMode
      ? this.outfitsService.putOutfit(this.outfitId()!, data, images)
      : this.outfitsService.postOutfit(data, images);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/outfits']);
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage =
          err.status === 400
            ? 'Datos inválidos. Revisa el nombre y las prendas.'
            : 'Error al guardar. Inténtalo de nuevo.';
      },
    });
  }

  private buildPayload(): CreateOutfitPayload {
    const value = this.form.getRawValue();

    return {
      name: value.name.trim(),
      description: value.description.trim(),
      season: [value.season],
      style: [value.style],
      favorite: this.currentFavorite,
      itemIds: this.selectedIds,
    };
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.uploadError = '';

    const okTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!okTypes.includes(file.type)) {
      this.uploadError = 'Sólo se permiten JPG, PNG o WEBP';
      input.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.uploadError = 'La imagen no puede superar 10 MB';
      input.value = '';
      return;
    }

    this.selectedFile = file;
    this.previewUrl = URL.createObjectURL(file);
    input.value = '';
  }

  cancel(): void {
    this.router.navigate(['/outfits']);
  }
}
