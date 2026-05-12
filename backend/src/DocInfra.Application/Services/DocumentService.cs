using DocInfra.Application.DTOs;
using DocInfra.Application.Interfaces;
using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace DocInfra.Application.Services
{
    public sealed class DocumentService
    {
        private const long MaxFileSizeBytes = 25 * 1024 * 1024; //25 MB
        private static readonly HashSet<string> AllowedMimeTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            "application/pdf",
            "image/jpeg",
            "image/jpg",
            "image/png"
        };
        private readonly IDocumentStorage _storage;
        public DocumentService(IDocumentStorage storage)
        {
            _storage = storage;
        }
        public async Task<UploadDocumentResult> UploadAsync(UploadDocumentRequest request, CancellationToken cancellationToken = default)
        {
            if (!AllowedMimeTypes.Contains(request.MimeType))
                throw new InvalidOperationException($"File type '{request.MimeType}' is not supported. " + "Allowed types: PDF, JPG, JPEG, PNG");
            
            if (request.Data.Length > MaxFileSizeBytes)
                throw new InvalidOperationException($"File size ({request.Data.Length / 1024 / 1024:F1} MB) exceeds the 25 MB limit.");
            var md5Hash = ComputeMd5(request.Data);

            var isDuplicate = await _storage.ExistsByHashAsync(md5Hash, cancellationToken);
            if (isDuplicate)
            {
                return new UploadDocumentResult(
                    Id: Guid.Empty,
                    FileName: request.FileName,
                    Md5Hash: md5Hash,
                    FileSize: request.Data.Length,
                    IsDuplicate: true,
                    Message: "A document with identical content already exists");
            }

            var id = await _storage.SaveAsync(request.FileName, request.MimeType, md5Hash, request.Data.Length, request.Data, cancellationToken);
            return new UploadDocumentResult(
                Id: id,
                FileName: request.FileName,
                Md5Hash: md5Hash,
                FileSize: request.Data.Length,
                IsDuplicate: false,
                Message: "Document uploaded successfully.");
        }
        public async Task<IReadOnlyList<DocumentDto>> GetAllMetadataAsync(CancellationToken cancellationToken = default) =>
            await _storage.GetAllMetadataAsync(cancellationToken);
        public async Task<DocumentDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            await _storage.GetMetadataAsync(id, cancellationToken);
        
        public async Task<(byte[] Data, string MimeType, string FileName)> GetContentAsync(Guid id, CancellationToken cancellationToken = default) => await _storage.GetAsync(id, cancellationToken);
        public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default) => await _storage.DeleteAsync(id, cancellationToken);
        private static string ComputeMd5(byte[] data)
        {
            var hash = MD5.HashData(data);
            return Convert.ToHexString(hash).ToLowerInvariant();
        }
    }
}
