using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Users;

public class UpdateUserRequest
{
    [MaxLength(100, ErrorMessage = "Display name cannot exceed 100 characters")]
    public string? DisplayName { get; set; }

    [MaxLength(500, ErrorMessage = "Bio cannot exceed 500 characters")]
    public string? Bio { get; set; }

    [RegularExpression(
        "^(online|idle|dnd|offline)$",
        ErrorMessage = "Status must be one of: online, idle, dnd, offline"
    )]
    public string? Status { get; set; }

    [MaxLength(500)]
    [Url(ErrorMessage = "Avatar URL must be a valid URL")]
    public string? AvatarUrl { get; set; }

    [MaxLength(500)]
    [Url(ErrorMessage = "Banner URL must be a valid URL")]
    public string? BannerUrl { get; set; }
}