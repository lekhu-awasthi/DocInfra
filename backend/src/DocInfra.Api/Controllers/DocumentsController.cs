using DocInfra.Application.DTOs;
using DocInfra.Application.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;

namespace DocInfra.Api.Controllers
{
    [ApiController]
    [Route("api/documents")]
    [Produces("application/json")]
    public sealed class DocumentsController : ControllerBase
    {
        private readonly DocumentService _documentService;
        private ILogger<DocumentsController> _logger;
        public DocumentsController(DocumentService documentService, ILogger<DocumentsController> logger)
        {
            _documentService = documentService;
            _logger = logger;
        }

        [HttpPost("upload")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Upload(IFormFile file, CancellationToken cancellation)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest(new { error = "No file Provided."});
            }
            try
            {
                using var ms = new MemoryStream();
                await file.CopyToAsync(ms, cancellation);
                var data = ms.ToArray();
                var request = new UploadDocumentRequest(FileName: file.FileName, MimeType: file.ContentType, Data: data);
                var result = await _documentService.UploadAsync(request, cancellation);
                if (result.IsDuplicate)
                {
                    return Conflict(new { message = result.Message, md5Hash = result.Md5Hash });
                }
                return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning("Upload validation failed: {Message}", ex.Message);
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected Error during upload.");
                return StatusCode(500, new { error = "An unexpected error occured" });
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        {
            var docs = await _documentService.GetAllMetadataAsync(cancellationToken);
            return Ok(docs);
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        {
            var doc = await _documentService.GetByIdAsync(id, cancellationToken);
            if(doc is null)
            {
                return NotFound(new { error = $"Document {id} not found." });
            }
            return Ok(doc);
        }
        [HttpGet("{id:guid}/content")]
        public async Task<IActionResult> GetContent(Guid id, CancellationToken cancellationToken)
        {
            try
            {
                var (data, mimeType, fileName) = await _documentService.GetContentAsync(id, cancellationToken);
                var contentDisposition = new Microsoft.Net.Http.Headers.ContentDispositionHeaderValue("inline");
                contentDisposition.SetHttpFileName(fileName);
                Response.Headers.ContentDisposition = contentDisposition.ToString();
                Response.Headers.Append("Cache-Control", "private, max-age=3600");
                return File(data, mimeType);
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { error = $"Document {id} not found." });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error streaming document {Id}.", id);
                return StatusCode(500, new { error = "Failed to retrieve document content." });
            }
        }
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete([FromRoute] Guid id, CancellationToken cancellationToken)
        {
            try
            {
                _logger.LogInformation("Deleting document {Id}", id);
                await _documentService.DeleteAsync(id, cancellationToken);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { error = $"Document {id} not found." });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting document {Id}.", id);
                return StatusCode(500, new { error = "Failed to delete document." });
            }
        }
    }
}
