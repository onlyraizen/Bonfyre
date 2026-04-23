using System.ComponentModel.DataAnnotations.Schema;

namespace Bonfyre.Api.Models;

public class PostLike
{
    public int Id { get; set; }

    public int PostId { get; set; }

    [ForeignKey(nameof(PostId))]
    public Post? Post { get; set; }

    public int UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}