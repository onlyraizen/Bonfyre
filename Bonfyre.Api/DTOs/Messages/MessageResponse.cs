using Bonfyre.Api.DTOs.Users;

namespace Bonfyre.Api.DTOs.Messages;

public class MessageResponse
{
    public int Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? ReadAt { get; set; }
    public UserPublicDto Sender { get; set; } = new();
    public UserPublicDto Receiver { get; set; } = new();
    public bool IsMine { get; set; }
}