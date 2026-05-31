import { Component, OnInit, OnDestroy, signal, ViewChild, ElementRef, HostListener, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { DocumentApiService } from '../services/document-api.service';
import { OcrLoaderService } from '../services/ocr-loader.service';
import { Document } from '../models/document.model';
import { MOCK_INDEX, IndexEntry } from '../../../data/mock-index.data';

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
    .sidebar-tab {
      cursor: pointer;
      padding: 12px 16px;
      border-left: 3px solid transparent;
      border-bottom: 1px solid #e5e7eb;
      transition: background-color 0.12s ease, border-color 0.12s ease;
    }
    .sidebar-tab:hover {
      background-color: #f3f4f6;
    }
    .sidebar-tab.active {
      border-left-color: #2563eb;
      background-color: #eff6ff;
    }
    .sidebar-tab.active .tab-label {
      color: #1d4ed8;
      font-weight: 600;
    }
    .text-preview {
      background-color: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 12px;
      font-size: 0.78rem;
      font-style: italic;
      color: #374151;
      line-height: 1.5;
    }
  `]
})
export class DocumentViewerComponent implements OnInit, OnDestroy {
  @ViewChild('overlayCanvas') overlayCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pdfViewerContainer') pdfViewerContainer!: ElementRef;

  doc = signal<Document | null>(null);
  contentUrl = signal<string>('');
  loading = signal(true);
  error = signal<string | null>(null);
  zoom = signal(1.0);
  currentPage = signal(1);
  selectedEntry = signal<IndexEntry | null>(null);

  allOcrEntries = signal<IndexEntry[]>([]);
  indexEntries = computed(() => {
    const page = this.currentPage();
    return this.allOcrEntries().filter(entry => entry.pageNumber === page);
  });

  private objectUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private api: DocumentApiService,
    private ocrLoader: OcrLoaderService
  ) {}

  ngOnInit() {
    this.loadOcrData();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadDocument(id);
  }

  private loadOcrData() {
    this.ocrLoader.loadOcrData().subscribe({
      next: (entries) => {
        this.allOcrEntries.set(entries);
      },
      error: (err) => {
        console.warn('Failed to load OCR data:', err);
        this.allOcrEntries.set(MOCK_INDEX);
      }
    });
  }

  ngOnDestroy() {
    this.cleanupObjectUrl();
  }

  @HostListener('window:resize')
  onResize(): void {
    const entry = this.selectedEntry();
    if (entry) this.drawHighlight(entry);
  }

  onCategorySelect(entry: IndexEntry): void {
    this.selectedEntry.set(entry);
    this.currentPage.set(entry.pageNumber);
    setTimeout(() => this.drawHighlight(entry), 150);
  }

  onPageRendered(): void {
    const entry = this.selectedEntry();
    if (entry) this.drawHighlight(entry);
  }

  drawHighlight(entry: IndexEntry): void {
    const container = this.pdfViewerContainer?.nativeElement;
    const canvas = this.overlayCanvas?.nativeElement;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pageEl = container.querySelector('.page') as HTMLElement | null;
    if (!pageEl) return;

    const pageWidth = pageEl.clientWidth;
    const scale = pageWidth / entry.pageWidth;

    const containerRect = container.getBoundingClientRect();
    const pageRect = pageEl.getBoundingClientRect();
    canvas.style.top  = `${pageRect.top  - containerRect.top}px`;
    canvas.style.left = `${pageRect.left - containerRect.left}px`;

    canvas.width  = pageWidth;
    canvas.height = entry.pageHeight * scale;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    entry.boundingRegions.forEach(region => {
      const poly = region.boundingPolygon;
      ctx.beginPath();
      ctx.moveTo(poly[0].x * scale, poly[0].y * scale);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i].x * scale, poly[i].y * scale);
      }
      ctx.closePath();
      ctx.fillStyle   = 'rgba(255, 220, 0, 0.35)';
      ctx.strokeStyle = 'rgba(255, 180, 0, 0.8)';
      ctx.lineWidth   = 1.5;
      ctx.fill();
      ctx.stroke();
    });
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