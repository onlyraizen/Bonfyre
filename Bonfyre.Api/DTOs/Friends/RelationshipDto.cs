namespace Bonfyre.Api.DTOs.Friends;

/// <summary>
/// Describes the friendship relationship between the current user and another user.
/// Used to decide which button to show on profile pages / user cards.
/// </summary>
public class RelationshipDto
{
    /// <summary>
    /// One of: "none", "pending_outgoing", "pending_incoming", "friends", "self"
    /// </summary>
    public string State { get; set; } = "none";

    /// <summary>
    /// The friendship row ID (if any exists), so the frontend can call
    /// accept/reject/unfriend against it.
    /// </summary>
    public int? FriendshipId { get; set; }
}