import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpEventType } from '@angular/common/http';
import { DocumentApiService } from '../services/document-api.service';

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './document-upload.component.html',
})
export class DocumentUploadComponent {
  isDragging = signal(false);
  uploading = signal(false);
  progress = signal(0);
  error = signal<string | null>(null);
  duplicateResult = signal<any>(null);

  constructor(
    private api: DocumentApiService,
    private router: Router
  ) {}

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleUpload(files[0]);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleUpload(file);
    }
  }

  private handleUpload(file: File) {
    // Basic validation
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      this.error.set('Unsupported file type. Please use PDF, JPG, or PNG.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      this.error.set('File size exceeds 25MB limit.');
      return;
    }

    this.uploading.set(true);
    this.progress.set(0);
    this.error.set(null);
    this.duplicateResult.set(null);

    this.api.uploadDocument(file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress) {
          this.progress.set(Math.round((100 * event.loaded) / (event.total || 100)));
        } else if (event.type === HttpEventType.Response) {
          const result = event.body;
          if (result) {
            this.router.navigate(['/documents', result.id, 'view']);
          }
        }
      },
      error: (err) => {
        this.uploading.set(false);
        if (err.status === 409) {
          this.duplicateResult.set(err.error);
        } else {
          this.error.set(err.error?.error || 'Upload failed. Please try again.');
        }
      }
    });
  }
}