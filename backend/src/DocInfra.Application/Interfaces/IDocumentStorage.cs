using DocInfra.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Application.Interfaces
{
    public interface IDocumentStorage
    {
        Task<Guid> SaveAsync(string fileName, string mimeType, string md5Hash, long fileSize, byte[] data, CancellationToken cancellationToken = default);
        Task<(byte[] Data, string MimeType, string FileName)> GetAsync(Guid id,CancellationToken cancellationToken = default);
        Task<bool> ExistsByHashAsync(string md5Hash, CancellationToken cancellationToken = default);
        Task<IReadOnlyList<DocumentDto>> GetAllMetadataAsync(CancellationToken cancellationToken = default);
        Task<DocumentDto?> GetMetadataAsync(Guid id,CancellationToken cancellationToken = default);
        Task DeleteAsync(Guid id,CancellationToken cancellationToken = default);

    }
}
