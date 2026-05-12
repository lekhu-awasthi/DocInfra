using DocInfra.Application.DTOs;
using DocInfra.Application.Interfaces;
using DocInfra.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Infrastructure.Storage
{
    public sealed class SqlDocumentStorage : IDocumentStorage
    {
        private readonly AppDbContext _db;
        public SqlDocumentStorage(AppDbContext db)
        {
            _db = db;
        }
        public async Task<Guid> SaveAsync(string fileName, string mimeType, string md5Hash, long fileSize, byte[] data, CancellationToken cancellationToken = default)
        {
            var document = Document.Create(fileName, mimeType, md5Hash, fileSize, data);
            _db.Documents.Add(document);
            await _db.SaveChangesAsync(cancellationToken);
            return document.Id;
        }
        public async Task<(byte[] Data, string MimeType, string FileName)> GetAsync(Guid guid, CancellationToken cancellation = default)
        {
            var doc = await _db.Documents.AsNoTracking().FirstOrDefaultAsync(d => d.Id == guid && !d.IsDeleted, cancellation)?? throw new KeyNotFoundException($"Document {guid} not found");
            return (doc.BinaryData, doc.MimeType, doc.FileName);
        }

        public async Task<bool> ExistsByHashAsync(string md5Hash, CancellationToken cancellation = default)
        {
            return await _db.Documents.AsNoTracking().AnyAsync(d => d.Md5Hash == md5Hash.ToLowerInvariant() && !d.IsDeleted, cancellation);
        }
        public async Task<IReadOnlyList<DocumentDto>> GetAllMetadataAsync(CancellationToken cancellation = default)
        {
            return await _db.Documents.AsNoTracking()
                .Where(d => !d.IsDeleted)
                .OrderByDescending(d => d.UploadedAt)
                .Select(d => new DocumentDto(
                    d.Id,
                    d.FileName,
                    d.OriginalFileName,
                    d.MimeType,
                    d.Md5Hash,
                    d.FileSize,
                    d.UploadedAt)).ToListAsync(cancellation);
        }
        public async Task<DocumentDto?> GetMetadataAsync(Guid id, CancellationToken cancellation = default)
        {
            return await _db.Documents
                .AsNoTracking()
                .Where(d => d.Id == id && !d.IsDeleted)
                .Select(d => new DocumentDto(
                    d.Id,
                    d.FileName,
                    d.OriginalFileName,
                    d.MimeType,
                    d.Md5Hash,
                    d.FileSize,
                    d.UploadedAt)).FirstOrDefaultAsync(cancellation);
        }
        public async Task DeleteAsync(Guid id, CancellationToken cancellation = default)
        {
            var doc = await _db.Documents
                .FirstOrDefaultAsync(d => d.Id == id, cancellation) ?? throw new KeyNotFoundException($"Document {id} not found.");
            doc.Delete();
            await _db.SaveChangesAsync(cancellation);
        }
    }
}
