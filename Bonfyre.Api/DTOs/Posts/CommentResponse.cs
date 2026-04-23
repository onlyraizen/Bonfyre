using Bonfyre.Api.DTOs.Users;

namespace Bonfyre.Api.DTOs.Posts;

public class CommentResponse
{
    public int Id { get; set; }
    public int PostId { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public UserPublicDto Author { get; set; } = new();
}