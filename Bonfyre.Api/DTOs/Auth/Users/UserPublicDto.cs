namespace Bonfyre.Api.DTOs.Users;

public class UserPublicDto
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public string? Bio { get; set; }
    public string Status { get; set; } = "offline";
    public string? AvatarUrl { get; set; }
    public string? BannerUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public int FriendCount { get; set; }
    public int PostCount { get; set; }
}