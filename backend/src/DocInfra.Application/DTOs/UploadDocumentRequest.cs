using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Application.DTOs
{
    public sealed record UploadDocumentRequest(

        string FileName,
        string MimeType, byte[] Data);
}
