import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CLOUDINARY,
  CLOUDINARY_UPLOAD_URL,
} from '../config/cloudinary';

interface CloudinaryUploadResponse {
  secure_url: string;
}

@Injectable({ providedIn: 'root' })
export class CloudinaryUploadService {
  private readonly http = inject(HttpClient);

  uploadImage(file: File): Observable<string> {
    this.assertValidFile(file);

    const body = new FormData();
    body.append('file', file);
    body.append('upload_preset', CLOUDINARY.uploadPreset);

    return this.http
      .post<CloudinaryUploadResponse>(CLOUDINARY_UPLOAD_URL, body)
      .pipe(map((res) => res.secure_url));
  }

  private assertValidFile(file: File): void {
    const okType = (CLOUDINARY.acceptedTypes as readonly string[]).includes(
      file.type,
    );
    if (!okType) {
      throw new Error('Solo se permiten JPG o PNG');
    }
    if (file.size > CLOUDINARY.maxBytes) {
      throw new Error('La imagen no puede superar 10 MB');
    }
  }
}
