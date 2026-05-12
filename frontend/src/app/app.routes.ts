import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'documents',
    pathMatch: 'full',
  },
  {
    path: 'documents',
    loadComponent: () =>
      import('./features/documents/list/document-list.component').then(
        (m) => m.DocumentListComponent
      ),
  },
  {
    path: 'documents/upload',
    loadComponent: () =>
      import('./features/documents/upload/document-upload.component').then(
        (m) => m.DocumentUploadComponent
      ),
  },
  {
    path: 'documents/:id/view',
    loadComponent: () =>
      import('./features/documents/viewer/document-viewer.component').then(
        (m) => m.DocumentViewerComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'documents',
  },
];