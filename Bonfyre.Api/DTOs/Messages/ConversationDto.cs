using Bonfyre.Api.DTOs.Users;

namespace Bonfyre.Api.DTOs.Messages;

public class ConversationDto
{
    public UserPublicDto Friend { get; set; } = new();
    public string? LastMessage { get; set; }
    public DateTime? LastMessageAt { get; set; }
    public bool LastMessageIsMine { get; set; }
    public int UnreadCount { get; set; }
}