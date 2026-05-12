using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Application.DTOs
{
    public sealed record DocumentDto(
        Guid Id,
        string FileName,
        string OriginalFileName,
        string MimeType,
        string Md5Hash,
        long FileSize,
        DateTime UploadedAt
    );
}
