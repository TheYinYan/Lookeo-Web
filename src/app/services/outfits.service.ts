import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Outfit,
  CreateOutfitPayload,
  UpdateOutfitPayload,
} from '../models/outfits';
import { Item } from '../models/items';

@Injectable({
  providedIn: 'root',
})
export class OutfitsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/outfits';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getOutfits(): Observable<Outfit[]> {
    return this.http.get<Outfit[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getOutfit(id: number): Observable<Outfit> {
    return this.http.get<Outfit>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  postOutfit(
    data: CreateOutfitPayload,
    images: File[] = [],
  ): Observable<Outfit> {
    const body = this.buildBody(data, images);
    return this.http.post<Outfit>(this.apiUrl, body, {
      headers: this.getHeaders(),
    });
  }

  putOutfit(
    id: number,
    data: UpdateOutfitPayload,
    images: File[] = [],
  ): Observable<Outfit> {
    const body = this.buildBody(data, images);
    return this.http.put<Outfit>(`${this.apiUrl}/${id}`, body, {
      headers: this.getHeaders(),
    });
  }

  deleteOutfit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  validateComposition(items: Item[]): string | null {
    const counts = items.reduce<Map<string, number>>((result, item) => {
      result.set(item.category, (result.get(item.category) ?? 0) + 1);
      return result;
    }, new Map());

    const hasRequiredItems = [
      'Parte superior',
      'Parte inferior',
      'Calzado',
    ].every((category) => counts.get(category) === 1);
    const hasTooManyAccessories =
      (counts.get('Complementos') ?? 0) > 1;

    return hasRequiredItems && !hasTooManyAccessories
      ? null
      : 'Selecciona una prenda superior, una inferior, un calzado y, como máximo, un complemento.';
  }

  private buildBody(
    data: CreateOutfitPayload | UpdateOutfitPayload,
    images: File[],
  ): CreateOutfitPayload | UpdateOutfitPayload | FormData {
    if (!images.length) return data;

    const body = new FormData();
    body.append('data', JSON.stringify(data));
    for (const image of images) {
      body.append('image', image);
    }
    return body;
  }
}
