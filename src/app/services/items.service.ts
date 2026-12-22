import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Item, CreateItemPayload, UpdateItemPayload } from '../models/items';
import { inject, Injectable } from '@angular/core';
import { DEFAULT_ITEM_IMAGE_URL } from '../models/item-options';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ItemsService {
  private http = inject(HttpClient);
  private apiUrl = 'https://server-lookeo.vercel.app/api/items';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  postItem(
    data: Omit<CreateItemPayload, 'imgUrl'>,
    images: File[] = [],
  ): Observable<Item> {
    if (!images.length) {
      return this.http.post<Item>(
        this.apiUrl,
        { ...data, imgUrl: [DEFAULT_ITEM_IMAGE_URL] },
        { headers: this.getHeaders() },
      );
    }

    const body = new FormData();
    body.append('data', JSON.stringify(data));
    for (const file of images) {
      body.append('images', file);
    }
    return this.http.post<Item>(this.apiUrl, body, { headers: this.getHeaders() });
  }

  getItems(): Observable<Item[]> {
    return this.http.get<Item[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getItem(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  putItem(
    id: number,
    data: Omit<UpdateItemPayload, 'imgUrl'>,
    images: File[] = [],
  ): Observable<Item> {
    const body = new FormData();
    body.append('data', JSON.stringify(data));
    for (const file of images) {
      body.append('images', file);
    }
    return this.http.put<Item>(`${this.apiUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}
