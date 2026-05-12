using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Application.DTOs
{
    public sealed record UploadDocumentResult(
        Guid Id, 
        string FileName,
        string Md5Hash,
        long FileSize,
        bool IsDuplicate,
        string Message);
}
