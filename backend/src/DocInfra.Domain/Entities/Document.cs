public sealed class Document
{
    public Guid Id { get; private set; }
    public string FileName { get; private set; } = string.Empty;
    public string OriginalFileName { get; private set; } = string.Empty;
    public string MimeType { get; private set; } = string.Empty;
    public string Md5Hash { get; private set; } = string.Empty;
    public long FileSize { get; private set; }
    public byte[] BinaryData { get; private set; } = [];
    public bool IsDeleted { get; private set; }
    public DateTime UploadedAt { get; private set; }

    private Document() { }
    public static Document Create(
        string fileName,
        string mimeType,
        string md5Hash,
        long fileSize,
        byte[] binaryData)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fileName);
        ArgumentException.ThrowIfNullOrWhiteSpace(mimeType);
        ArgumentException.ThrowIfNullOrWhiteSpace(md5Hash);
        ArgumentNullException.ThrowIfNull(binaryData);

        var originalFileName = fileName.Trim();
        var extention = Path.GetExtension(originalFileName);
        var uniqueFileName = $"{DateTime.UtcNow:yyyyMMdd_HHmmss}_{Guid.NewGuid().ToString("N")[..8]}{extention}";

        return new Document
        {
            Id = Guid.NewGuid(),
            FileName = uniqueFileName,
            OriginalFileName = originalFileName,
            MimeType = mimeType.Trim(),
            Md5Hash = md5Hash.ToLowerInvariant(),
            FileSize = fileSize,
            BinaryData = binaryData,
            UploadedAt = DateTime.UtcNow,
            IsDeleted = false
        };
    }
    public void Delete()
    {
        IsDeleted = true;
    }
    
}