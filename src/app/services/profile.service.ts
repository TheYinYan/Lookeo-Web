import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProfileUser, UpdateProfilePayload } from '../models/profile';


@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://server-lookeo.vercel.app/api/users';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getProfile(id: number): Observable<ProfileUser> {
    return this.http.get<ProfileUser>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  updateProfile(id: number, payload: UpdateProfilePayload): Observable<ProfileUser> {
    return this.http.put<ProfileUser>(`${this.apiUrl}/${id}`, payload, {
      headers: this.getHeaders(),
    });
  }

  uploadAvatar(file: File): Observable<ProfileUser> {
    const body = new FormData();
    body.append('avatar', file);

    return this.http.post<ProfileUser>(`${this.apiUrl}/avatar`, body, {
      headers: this.getHeaders(),
    });
  }
}
