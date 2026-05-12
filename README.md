# DocInfra — OCR Document Infrastructure

A production-ready document storage, retrieval, and viewing infrastructure built with Angular 20 and ASP.NET Core 10 Web API. This system is designed as a foundation for a future OCR pipeline.

## Tech Stack

- **Frontend**: Angular 20 (Standalone Architecture), Bootstrap 5.3, ng2-pdf-viewer
- **Backend**: ASP.NET Core 10, Entity Framework Core 10, Clean Architecture
- **Database**: SQL Server

For a detailed walkthrough on how to build this from scratch, see [development.md](./development.md).

## Key Features

- **Binary Storage**: Documents are stored as `VARBINARY(MAX)` in SQL Server.
- **Deduplication**: MD5 hash is generated for every file to detect and prevent duplicate uploads.
- **Clean Architecture**: Storage is abstracted behind an interface (`IDocumentStorage`), allowing easy future migration to Azure Blob Storage or AWS S3.
- **Modern UI**: Dark-themed, responsive interface using Tailwind CSS.
- **PDF Viewer**: Integrated PDF viewing with zoom and download capabilities.

## Setup Instructions

### Prerequisites

- .NET 10 SDK
- Node.js (v20+)
- SQL Server (LocalDB or Express)

### Backend Setup

1. Open `backend/src/DocInfra.Api/appsettings.json`.
2. Update the `DefaultConnection` string to point to your SQL Server instance.
3. Run migrations and start the API:
   ```bash
   cd backend
   dotnet run --project src/DocInfra.Api
   ```
   *The database will be automatically created and migrated on startup.*

### Frontend Setup

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```
3. Open [http://localhost:4200](http://localhost:4200) in your browser.

## API Endpoints

- `POST /api/documents/upload`: Upload a new document (multipart/form-data).
- `GET /api/documents`: List all document metadata (no binary data).
- `GET /api/documents/{id}`: Get metadata for a specific document.
- `GET /api/documents/{id}/content`: Stream the binary content of a document.

## Architecture Rules

- **Separation of Concerns**: Metadata queries never load the binary column.
- **Validation**: File types and sizes are validated both on frontend and backend.
- **Deduplication**: If an identical file is uploaded, a `409 Conflict` is returned with the existing document's metadata.