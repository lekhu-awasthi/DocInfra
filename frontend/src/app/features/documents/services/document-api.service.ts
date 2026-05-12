import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Document, UploadResult } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentApiService {
  private readonly baseUrl = 'https://localhost:7222/api/documents';
  constructor(private http: HttpClient) {}

  uploadDocument(file: File): Observable<HttpEvent<UploadResult>> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    const req = new HttpRequest('POST', `${this.baseUrl}/upload`, formData, {
      reportProgress: true,
    });
    return this.http.request<UploadResult>(req);
  }

  getAllDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(this.baseUrl);
  }

  getDocumentById(id: string): Observable<Document> {
    return this.http.get<Document>(`${this.baseUrl}/${id}`);
  }

  getContentUrl(id: string): string {
    return `${this.baseUrl}/${id}/content`;
  }

  getDocumentContent(id: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/content`, { responseType: 'blob' });
  }

  deleteDocument(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}