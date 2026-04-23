using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Messages;

public class SendMessageRequest
{
    [Required]
    public int ReceiverId { get; set; }

    [Required]
    [MinLength(1, ErrorMessage = "Message cannot be empty")]
    [MaxLength(2000, ErrorMessage = "Message cannot exceed 2000 characters")]
    public string Content { get; set; } = string.Empty;
}