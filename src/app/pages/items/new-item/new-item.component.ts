import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ItemsService } from '../../../services/items.service';
import { Item } from '../../../models/items';
import {
  DEFAULT_ITEM_IMAGE_URL,
  ITEM_COLORS,
  ITEM_SEASONS,
  ITEM_STYLES,
  ITEM_TYPES,
} from '../../../models/item-options';

@Component({
  selector: 'app-new-item',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './new-item.component.html',
  styleUrl: './new-item.component.css'
})
export class NewItemComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly itemsService  = inject(ItemsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly types = ITEM_TYPES;
  readonly colors = ITEM_COLORS;
  readonly seasons = ITEM_SEASONS;
  readonly styles = ITEM_STYLES;

  isEditMode = false;
  itemId : number | null = null;
  previewUrl = DEFAULT_ITEM_IMAGE_URL;
  isLoading = false;
  isSaving = false;
  errorMessage = '';

  form = this.fb.nonNullable.group({
    type : ['', Validators.required],
    color: ['', Validators.required],
    season: ['', Validators.required],
    style: ['', Validators.required],
    notes: [''],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.itemId = Number(idParam);
      this.loadItem(this.itemId);
    }
  }

  private loadItem(id: number): void {
    this.isLoading = true;
    this.itemsService.getItem(id).subscribe({
      next: (item) => {
        this.form.patchValue({
          type: item.type,
          color: item.color[0] ?? '',
          season: item.season[0] ?? '',
          style: item.style[0] ?? '',
          notes: item.notes ?? '',
        });
        this.previewUrl = item.imgUrl[0] || DEFAULT_ITEM_IMAGE_URL;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar la prenda';
        this.isLoading = false;
      }
    });
  }

  private buildPayload(): Omit<Item, 'id' | 'createdAt'> {
    const value = this.form.getRawValue();
    return {
      type: value.type,
        color: [value.color],
        season: [value.season],
        style: [value.style],
        imgUrl: [this.previewUrl || DEFAULT_ITEM_IMAGE_URL],
        notes: value.notes.trim(),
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
        ? this.itemsService.putItem(this.itemId, { ...payload, id: this.itemId })
        : this.itemsService.postItem(payload as Item);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/wardrobe']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving = false;
        this.errorMessage =
          err.error?.message || 'No se pudo guardar la prenda';
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/wardrobe']);
  }

  get selectedTags(): string[] {
    const { color, style, season } = this.form.getRawValue();
    return [color, style, season].filter(Boolean);
  }

}
