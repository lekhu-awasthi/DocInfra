export interface Document {
  id: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  md5Hash: string;
  fileSize: number;
  uploadedAt: string;
}

export interface UploadResult {
  id: string;
  fileName: string;
  md5Hash: string;
  fileSize: number;
  isDuplicate: boolean;
  message: string;
}

export interface ApiError {
  error: string;
  message?: string;
}