using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Bonfyre.Api.Models;

public class Friendship
{
    public int Id { get; set; }

    [Required]
    public int RequesterId { get; set; }

    [ForeignKey(nameof(RequesterId))]
    public User? Requester { get; set; }

    [Required]
    public int AddresseeId { get; set; }

    [ForeignKey(nameof(AddresseeId))]
    public User? Addressee { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "pending"; // pending | accepted | rejected

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RespondedAt { get; set; }
}