import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DocumentApiService } from '../services/document-api.service';
import { Document } from '../models/document.model';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './document-list.component.html',
})
export class DocumentListComponent implements OnInit {
  documents = signal<Document[]>([]);
  loading = signal(false);
  error = signal('');

  constructor(private api: DocumentApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.getAllDocuments().subscribe({
      next: (docs) => { this.documents.set(docs); this.loading.set(false); },
      error: (e) => { this.error.set(e?.message ?? 'Unknown error'); this.loading.set(false); },
    });
  }

  totalSizeMb(): string {
    return (this.documents().reduce((s, d) => s + d.fileSize, 0) / 1024 / 1024).toFixed(1);
  }

  formatSize(b: number): string {
    if (b < 1024) return `${b} B`;
    if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / 1048576).toFixed(1)} MB`;
  }

  typeLabel(m: string): string {
    if (m === 'application/pdf') return 'PDF';
    if (m.includes('png')) return 'PNG';
    return 'JPG';
  }

  iconClass(m: string): string {
    if (m === 'application/pdf') return 'bg-red-900/60 text-red-300';
    if (m.includes('png')) return 'bg-emerald-900/60 text-emerald-300';
    return 'bg-amber-900/60 text-amber-300';
  }

  mimeShort(m: string): string {
    const map: Record<string, string> = { 'application/pdf': 'PDF', 'image/jpeg': 'JPEG', 'image/jpg': 'JPG', 'image/png': 'PNG' };
    return map[m] ?? m;
  }

  mimeClass(m: string): string {
    if (m === 'application/pdf') return 'bg-red-900/40 text-red-300';
    if (m.includes('png')) return 'bg-emerald-900/40 text-emerald-300';
    return 'bg-amber-900/40 text-amber-300';
  }

  deleteDocument(id: string) {
    if (confirm('Are you sure you want to delete this document?')) {
      this.api.deleteDocument(id).subscribe({
        next: () => {
          this.load();
        },
        error: (e) => {
          this.error.set(e?.message ?? 'Failed to delete document');
        }
      });
    }
  }
}