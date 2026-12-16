import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateItemPayload } from '../../../models/items';
import {
  DEFAULT_ITEM_IMAGE_URL,
  ITEM_CATEGORIES,
  ITEM_COLORS,
  ITEM_SEASONS,
  ITEM_STYLES,
  ITEM_TYPES_BY_CATEGORY,
  ItemCategory,
} from '../../../models/item-options';
import { ItemsService } from '../../../services/items.service';


@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './item-form.component.html',
})
export class ItemFormComponent implements OnInit {
  mode = input.required<'create' | 'edit'>();
  itemId = input<number | null>();

  private readonly fb = inject(FormBuilder);
  private readonly itemsService = inject(ItemsService);
  private readonly router = inject(Router);

  readonly colors = ITEM_COLORS;
  readonly seasons = ITEM_SEASONS;
  readonly styles = ITEM_STYLES;
  readonly categories = ITEM_CATEGORIES;

  previewUrl = DEFAULT_ITEM_IMAGE_URL;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  currentFavorite = false;
  uploadError = '';
  hasCustomImage = false;
  selectedFile: File | null = null;

  form = this.fb.nonNullable.group({
    type: ['', Validators.required],
    category: ['', Validators.required],
    color: ['', Validators.required],
    season: ['', Validators.required],
    style: ['', Validators.required],
    notes: [''],
  });

  get isEditMode(): boolean {
    return this.mode() === 'edit';
  }

  ngOnInit(): void {
    if (this.isEditMode && this.itemId() != null) {
      this.loadItem(this.itemId()!);
    }
  }

  private loadItem(id: number): void {
    this.isLoading = true;
    this.itemsService.getItem(id).subscribe({
      next: (item) => {
        this.form.patchValue({
          type: item.type,
          category: item.category,
          color: item.color[0] ?? '',
          season: item.season[0] ?? '',
          style: item.style[0] ?? '',
          notes: item.notes ?? '',
        });
        this.currentFavorite = item.favorite ?? false;
        this.previewUrl = item.imgUrl[0] || DEFAULT_ITEM_IMAGE_URL;
        this.hasCustomImage =
          !!item.imgUrl[0] && item.imgUrl[0] !== DEFAULT_ITEM_IMAGE_URL;
        this.isLoading = false;
      },
      error: () => {
        void this.router.navigate(['/wardrobe/new']);
        this.errorMessage = 'No se pudo cargar la prenda';
        this.isLoading = false;
      },
    });
  }

  private buildPayload(): Omit<CreateItemPayload, 'imgUrl'> {
    const value = this.form.getRawValue();
    return {
      type: value.type,
      category: value.category,
      color: [value.color],
      season: [value.season],
      style: [value.style],
      notes: value.notes.trim(),
      favorite: this.currentFavorite,
    };
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const data = this.buildPayload();
    const images = this.selectedFile ? [this.selectedFile] : [];

    const request$ =
      this.isEditMode && this.itemId() != null
        ? this.itemsService.putItem(this.itemId()!, data, images)
        : this.itemsService.postItem(data, images);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        void this.router.navigate(['/wardrobe']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'No se pudo guardar la prenda';
      },
    });
  }

  onCancel(): void {
    void this.router.navigate(['/wardrobe']);
  }

  get availableTypes(): readonly string[] {
    const category = this.form.controls.category.value as ItemCategory | '';
    if (!category) return [];
    return ITEM_TYPES_BY_CATEGORY[category] ?? [];
  }

  onCategoryChange(): void {
    this.form.controls.type.setValue('');
  }

  get selectedTags(): string[] {
    const { color, style, season } = this.form.getRawValue();
    return [color, style, season].filter(Boolean);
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

}
