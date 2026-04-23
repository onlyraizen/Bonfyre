using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Posts;

public class CreateCommentRequest
{
    [Required]
    [MinLength(1, ErrorMessage = "Comment cannot be empty")]
    [MaxLength(1000, ErrorMessage = "Comment cannot exceed 1000 characters")]
    public string Content { get; set; } = string.Empty;
}