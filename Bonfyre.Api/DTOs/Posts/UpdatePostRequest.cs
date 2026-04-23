using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Posts;

public class UpdatePostRequest
{
    [MaxLength(2000, ErrorMessage = "Content cannot exceed 2000 characters")]
    public string? Content { get; set; }

    [MaxLength(500)]
    [Url(ErrorMessage = "Image URL must be a valid URL")]
    public string? ImageUrl { get; set; }

    /// <summary>
    /// Set to true to explicitly remove the image (distinct from leaving ImageUrl null/unset).
    /// </summary>
    public bool RemoveImage { get; set; } = false;
}