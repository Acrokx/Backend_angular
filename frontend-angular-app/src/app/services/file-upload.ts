import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private apiUrl = 'http://localhost:8000/api'; // Laravel API

  constructor(private http: HttpClient) { }

  uploadFiles(files: FileList, productId: number): Observable<any> {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images[]', files[i]);
    }
    formData.append('product_id', productId.toString());

    return this.http.post(`${this.apiUrl}/upload/images`, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  uploadSingleFile(file: File, productId: number): Observable<any> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('product_id', productId.toString());

    return this.http.post(`${this.apiUrl}/upload/image`, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  uploadWithProgress(file: File, productId: number): Observable<any> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('product_id', productId.toString());

    return this.http.post(`${this.apiUrl}/upload/image`, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map(event => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            const progress = Math.round(100 * event.loaded! / event.total!);
            return { status: 'progress', message: progress };
          case HttpEventType.Response:
            return { status: 'complete', body: event.body };
          default:
            return { status: 'uploading' };
        }
      })
    );
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  validateFile(file: File): { valid: boolean, error?: string } {
    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Tipo de archivo no permitido. Solo imágenes JPEG, PNG, JPG o GIF.' };
    }

    // Validar tamaño (2MB máximo)
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      return { valid: false, error: 'El archivo es demasiado grande. Máximo 2MB.' };
    }

    return { valid: true };
  }
}
