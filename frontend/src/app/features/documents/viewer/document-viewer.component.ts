import { Component, OnInit, OnDestroy, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { DocumentApiService } from '../services/document-api.service';
import { Document } from '../models/document.model';

// Set worker source for PDF.js
(window as any).pdfWorkerSrc = '/assets/pdf.worker.min.mjs';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, RouterLink, PdfViewerModule],
  templateUrl: './document-viewer.component.html',
  styles: [`
    :host ::ng-deep .pdfViewer {
      background-color: transparent !important;
    }
  `]
})
export class DocumentViewerComponent implements OnInit, OnDestroy {
  doc = signal<Document | null>(null);
  contentUrl = signal<string>('');
  loading = signal(true);
  error = signal<string | null>(null);
  zoom = signal(1.0);
  private objectUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private api: DocumentApiService
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDocument(id);
    }
  }

  ngOnDestroy() {
    this.cleanupObjectUrl();
  }

  private cleanupObjectUrl() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  loadDocument(id: string) {
    this.loading.set(true);
    this.api.getDocumentById(id).subscribe({
      next: (doc) => {
        console.log('Document metadata loaded:', doc);
        this.doc.set(doc);
        this.fetchContent(id);
      },
      error: (err) => {
        console.error('Metadata fetch error:', err);
        this.loading.set(false);
        this.error.set('Document could not be retrieved. It may have been deleted or moved.');
      }
    });
  }

  private fetchContent(id: string) {
    this.cleanupObjectUrl();
    this.api.getDocumentContent(id).subscribe({
      next: (blob) => {
        console.log('Document content blob received:', blob.type, blob.size);
        this.objectUrl = URL.createObjectURL(blob);
        this.contentUrl.set(this.objectUrl);
        // For images, the (load) event in template will set loading to false.
        // For PDF, (after-load-complete) will do it.
      },
      error: (err) => {
        console.error('Content fetch error:', err);
        this.loading.set(false);
        this.error.set('Failed to download document content.');
      }
    });
  }

  isPdf(): boolean {
    const mime = this.doc()?.mimeType?.toLowerCase() || '';
    return mime === 'application/pdf' || mime.endsWith('/pdf');
  }

  isImage(): boolean {
    const mime = this.doc()?.mimeType || '';
    return mime.startsWith('image/');
  }

  zoomIn() {
    this.zoom.update(z => Math.min(z + 0.2, 3.0));
  }

  zoomOut() {
    this.zoom.update(z => Math.max(z - 0.2, 0.5));
  }

  onProgress(progressData: any) {
    console.log('PDF Loading Progress:', progressData);
  }

  onLoadComplete(pdfData: any) {
    console.log('PDF Loaded Successfully:', pdfData);
    this.loading.set(false);
  }

  onError(err: any) {
    console.error('Viewer rendering error:', err);
    this.loading.set(false);
    this.error.set('Failed to render document content. The file may be corrupt or the format is not supported by your browser.');
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}