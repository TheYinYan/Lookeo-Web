import { Component, inject, input, OnInit } from '@angular/core';
import { OutfitsService } from '../../../services/outfits.service';
import { ItemsService } from '../../../services/items.service';
import { DEFAULT_OUTFITS_IMAGE_URL } from '../../../models/outfits-options';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Item } from '../../../models/items';
import { ITEM_TYPES_BY_CATEGORY } from '../../../models/item-options';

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

  readonly defaultImg = DEFAULT_OUTFITS_IMAGE_URL;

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
  hasCustomImage = false;
  selectedFile: File | null = null;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(1)]],
  });

  ngOnInit(): void {
    this.loadAvailableItems();
    if (this.isEditMode() && this.outfitId() != null) {
      this.loadOutfit(this.outfitId()!);
    }
  }

  isEditMode(): boolean {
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
        this.form.patchValue({ name: data.name });

        for (const item of data.items) {
          const cat = this.categorize(item);
          if (cat) this.selectedByCategory[cat] = item.id;
        }

        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el outfit.';
        this.isLoading = false;
      },
    });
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

  onCategoryChange(key: CategoryKey, value: string): void {
    this.selectedByCategory[key] = value ? Number(value) : null;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const itemIds = this.selectedIds;
    if (itemIds.length < 2) {
      this.errorMessage = 'Debes seleccionar al menos dos prendas.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const data = { name: this.form.getRawValue().name, itemIds };
    const request$ = this.isEditMode()
      ? this.outfitsService.putOutfit(this.outfitId()!, data)
      : this.outfitsService.postOutfit(data);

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
    this.hasCustomImage = true;
    this.previewUrl = URL.createObjectURL(file);
    input.value = '';
  }

  cancel(): void {
    this.router.navigate(['/outfits']);
  }
}
