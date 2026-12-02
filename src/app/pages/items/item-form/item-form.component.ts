import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Item } from '../../../models/items';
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
import { CloudinaryUploadService } from '../../../services/cloudinary-upload.service';


@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.css',
})
export class ItemFormComponent implements OnInit {
  @Input({ required: true }) mode!: 'create' | 'edit';
  @Input() itemId: number | null = null;

  private readonly fb = inject(FormBuilder);
  private readonly itemsService = inject(ItemsService);
  private readonly router = inject(Router);
  private readonly cloudinaryUpload = inject(CloudinaryUploadService);

  readonly colors = ITEM_COLORS;
  readonly seasons = ITEM_SEASONS;
  readonly styles = ITEM_STYLES;
  readonly categories = ITEM_CATEGORIES;

  previewUrl = DEFAULT_ITEM_IMAGE_URL;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  currentFavorite = false;

  isUploading = false;
  uploadError = '';
  hasCustomImage = false;

  form = this.fb.nonNullable.group({
    type: ['', Validators.required],
    category: ['', Validators.required],
    color: ['', Validators.required],
    season: ['', Validators.required],
    style: ['', Validators.required],
    notes: [''],
  });

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  ngOnInit(): void {
    if (this.isEditMode && this.itemId != null) {
      this.loadItem(this.itemId);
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
        this.router.navigate(['/wardrobe/new']);
        this.errorMessage = 'No se pudo cargar la prenda';
        this.isLoading = false;
      },
    });
  }

  private buildPayload(): Omit<Item, 'id' | 'createdAt'> {
    const value = this.form.getRawValue();
    return {
      type: value.type,
      category: value.category,
      color: [value.color],
      season: [value.season],
      style: [value.style],
      imgUrl: [this.previewUrl || DEFAULT_ITEM_IMAGE_URL],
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
    const payload = this.buildPayload();

    const request$ =
      this.isEditMode && this.itemId != null
        ? this.itemsService.putItem(this.itemId, payload)
        : this.itemsService.postItem(payload);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/wardrobe']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'No se pudo guardar la prenda';
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/wardrobe']);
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
    this.isUploading = true;
    try {
      this.cloudinaryUpload.uploadImage(file).subscribe({
        next: (url) => {
          this.previewUrl = url;
          this.hasCustomImage = true;
          this.isUploading = false;
          input.value = '';
        },
        error: (err) => {
          this.isUploading = false;
          this.uploadError =
            err?.error?.error?.message ||
            err?.message ||
            'No se pudo subir la imagen';
          input.value = '';
        },
      });
    } catch (err) {
      this.isUploading = false;
      this.uploadError =
        err instanceof Error ? err.message : 'Archivo no válido';
      input.value = '';
    }
  }

}
