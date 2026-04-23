using Bonfyre.Api.DTOs.Users;

namespace Bonfyre.Api.DTOs.Posts;

public class PostResponse
{
    public int Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public UserPublicDto Author { get; set; } = new();

    public int LikeCount { get; set; }
    public int CommentCount { get; set; }
    public bool LikedByMe { get; set; }
}