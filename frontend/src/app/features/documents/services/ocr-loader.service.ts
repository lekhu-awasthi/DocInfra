import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IndexEntry } from '../../../data/mock-index.data';

interface OcrEntry {
  index: number;
  role: string;
  pageWidth: number;
  pageHeight: number;
  boundingRegions: Array<{
    pageNumber: number;
    boundingPolygon: Array<{ isEmpty?: boolean; x: number; y: number }>;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class OcrLoaderService {
  constructor(private http: HttpClient) {}

  loadOcrData(): Observable<IndexEntry[]> {
    return this.http.get<OcrEntry[]>('/OCR with Index.json').pipe(
      map(entries => {
        return entries.map((entry, idx) => ({
          index: entry.index,
          category: `Text Block ${entry.index}`,
          text: `OCR Region ${entry.index} on page ${entry.boundingRegions[0]?.pageNumber || 'N/A'}`,
          pageNumber: entry.boundingRegions[0]?.pageNumber || 1,
          boundingRegions: entry.boundingRegions,
          pageWidth: entry.pageWidth,
          pageHeight: entry.pageHeight
        }));
      })
    );
  }
}
