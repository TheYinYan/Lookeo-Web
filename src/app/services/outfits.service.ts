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

  private buildBody(
    data: CreateOutfitPayload | UpdateOutfitPayload,
    images: File[],
  ): CreateOutfitPayload | UpdateOutfitPayload | FormData {
    if (!images.length) return data;

    const body = new FormData();
    body.append('data', JSON.stringify(data));
    for (const image of images) {
      body.append('images', image);
    }
    return body;
  }
}
