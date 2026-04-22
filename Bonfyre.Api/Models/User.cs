using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? DisplayName { get; set; }

    [MaxLength(500)]
    public string? Bio { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = "offline"; // online | idle | dnd | offline

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}