using Bonfyre.Api.DTOs.Users;

namespace Bonfyre.Api.DTOs.Friends;

/// <summary>
/// Represents a friendship relationship from the current user's perspective.
/// </summary>
public class FriendshipDto
{
    public int Id { get; set; }
    public string Status { get; set; } = string.Empty; // pending | accepted | rejected
    public string Direction { get; set; } = string.Empty; // incoming | outgoing
    public DateTime CreatedAt { get; set; }
    public DateTime? RespondedAt { get; set; }
    public UserPublicDto User { get; set; } = new(); // the OTHER user in this friendship
}