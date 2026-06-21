export interface BoundingPolygon {
  isEmpty?: boolean;
  x: number; // in inches
  y: number; // in inches
}

export interface BoundingRegion {
  pageNumber: number;
  boundingPolygon: BoundingPolygon[];
}

export interface IndexEntry {
  category?: string;
  text?: string;
  pageNumber: number;
  boundingRegions: BoundingRegion[];
  pageWidth: number;  // in inches
  pageHeight: number; // in inches
  index?: number;
}

export const MOCK_INDEX: IndexEntry[] = [
  {
    category: 'Complaints',
    text: 'Patient presenting with severe fever and sore throat for 3 days.',
    pageNumber: 1,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 1,
      boundingPolygon: [
        { x: 0.9789, y: 0.9501 },
        { x: 5.6773, y: 0.9549 },
        { x: 5.677,  y: 1.1506 },
        { x: 0.9786, y: 1.1458 }
      ]
    }]
  },
  {
    category: 'HPI',
    text: 'Fever started 3 days ago, progressively worsening. No cough. Mild fatigue.',
    pageNumber: 1,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 1,
      boundingPolygon: [
        { x: 0.9789, y: 1.671  },
        { x: 7.1247, y: 1.671  },
        { x: 7.1247, y: 2.4874 },
        { x: 0.9789, y: 2.4874 }
      ]
    }]
  },
  {
    category: 'Review of Systems',
    text: 'Positive for fever, sore throat, fatigue. Negative for cough, chest pain, shortness of breath.',
    pageNumber: 2,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 2,
      boundingPolygon: [
        { x: 0.4775, y: 3.0842 },
        { x: 8.0129, y: 3.0842 },
        { x: 8.0129, y: 3.3898 },
        { x: 0.4775, y: 3.3898 }
      ]
    }]
  },
  {
    category: 'Medications',
    text: 'Amoxicillin 500mg TID x 7 days. Ibuprofen 400mg PRN for fever.',
    pageNumber: 2,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 2,
      boundingPolygon: [
        { x: 0.4823, y: 4.4566 },
        { x: 8.0081, y: 4.4566 },
        { x: 8.0081, y: 4.7526 },
        { x: 0.4823, y: 4.7526 }
      ]
    }]
  },
  {
    category: 'Treatment Plan',
    text: 'Start antibiotics. Rest and hydration. Follow up in 5 days if symptoms persist.',
    pageNumber: 3,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 3,
      boundingPolygon: [
        { x: 0.9789, y: 2.6545 },
        { x: 5.6017, y: 2.6593 },
        { x: 5.6014, y: 2.8455 },
        { x: 0.9789, y: 2.8407 }
      ]
    }]
  },
  {
    category: 'Physical Exam',
    text: 'Temp 38.9°C. Throat erythematous with tonsillar exudate. No lymphadenopathy.',
    pageNumber: 3,
    pageWidth: 8.5,
    pageHeight: 11,
    boundingRegions: [{
      pageNumber: 3,
      boundingPolygon: [
        { x: 0.4775, y: 5.0842 },
        { x: 8.0129, y: 5.0842 },
        { x: 8.0129, y: 5.5898 },
        { x: 0.4775, y: 5.5898 }
      ]
    }]
  }
];
