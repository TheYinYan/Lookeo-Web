import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Item, CreateItemPayload, UpdateItemPayload } from '../models/items';
import { inject, Injectable } from '@angular/core';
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

  postItem(item: CreateItemPayload): Observable<Item> {
    return this.http.post<Item>(this.apiUrl, item, { headers: this.getHeaders() });
  }

  getItems(): Observable<Item[]> {
    return this.http.get<Item[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getItem(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  putItem(id: number, item: UpdateItemPayload): Observable<Item> {
    return this.http.put<Item>(`${this.apiUrl}/${id}`, item, { headers: this.getHeaders() });
  }

  deleteItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}
