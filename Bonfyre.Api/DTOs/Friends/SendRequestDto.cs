using System.ComponentModel.DataAnnotations;

namespace Bonfyre.Api.DTOs.Friends;

public class SendRequestDto
{
    [Required]
    public int AddresseeId { get; set; }
}