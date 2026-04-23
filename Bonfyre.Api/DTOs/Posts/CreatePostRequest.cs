using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Posts;

public class CreatePostRequest
{
    [Required(ErrorMessage = "Content is required")]
    [MaxLength(2000, ErrorMessage = "Content cannot exceed 2000 characters")]
    public string Content { get; set; } = string.Empty;

    [MaxLength(500)]
    [Url(ErrorMessage = "Image URL must be a valid URL")]
    public string? ImageUrl { get; set; }
}