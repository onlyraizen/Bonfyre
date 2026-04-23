using Bonfyre.Api.Data;
using Bonfyre.Api.DTOs.Messages;
using Bonfyre.Api.DTOs.Users;
using Bonfyre.Api.Extensions;
using Bonfyre.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Bonfyre.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessagesController : ControllerBase
{
    private readonly BonfyreDbContext _db;

    public MessagesController(BonfyreDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// List all conversations the current user has had, newest activity first.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ConversationDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ConversationDto>>> GetConversations()
    {
        var currentUserId = User.GetUserId();

        // Get all messages involving the current user
        var messages = await _db.Messages
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .Where(m => m.SenderId == currentUserId || m.ReceiverId == currentUserId)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();

        // Group by the OTHER user
        var conversations = messages
            .GroupBy(m => m.SenderId == currentUserId ? m.ReceiverId : m.SenderId)
            .Select(g =>
            {
                var otherUserId = g.Key;
                var latest = g.First(); // already sorted desc
                var other = latest.SenderId == currentUserId ? latest.Receiver : latest.Sender;

                return new ConversationDto
                {
                    Friend = other == null ? new UserPublicDto() : new UserPublicDto
                    {
                        Id = other.Id,
                        Username = other.Username,
                        DisplayName = other.DisplayName,
                        Status = other.Status,
                        AvatarUrl = other.AvatarUrl,
                        CreatedAt = other.CreatedAt
                    },
                    LastMessage = latest.Content,
                    LastMessageAt = latest.CreatedAt,
                    LastMessageIsMine = latest.SenderId == currentUserId,
                    UnreadCount = g.Count(m => m.ReceiverId == currentUserId && m.ReadAt == null)
                };
            })
            .OrderByDescending(c => c.LastMessageAt)
            .ToList();

        return Ok(conversations);
    }

    /// <summary>
    /// Get the full message thread between the current user and a friend.
    /// </summary>
    [HttpGet("{friendId:int}")]
    [ProducesResponseType(typeof(IEnumerable<MessageResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<MessageResponse>>> GetThread(int friendId)
    {
        var currentUserId = User.GetUserId();

        var messages = await _db.Messages
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .Where(m =>
                (m.SenderId == currentUserId && m.ReceiverId == friendId) ||
                (m.SenderId == friendId && m.ReceiverId == currentUserId))
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        var dtos = messages.Select(m => MapMessageToDto(m, currentUserId)).ToList();
        return Ok(dtos);
    }

    /// <summary>
    /// Send a new message to a friend.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(MessageResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<MessageResponse>> Send([FromBody] SendMessageRequest request)
    {
        var currentUserId = User.GetUserId();

        if (request.ReceiverId == currentUserId)
            return BadRequest(new { message = "You can't message yourself." });

        var receiver = await _db.Users.FindAsync(request.ReceiverId);
        if (receiver == null)
            return BadRequest(new { message = "Recipient does not exist." });

        // Must be friends to message
        var areFriends = await _db.Friendships.AnyAsync(f =>
            f.Status == "accepted" &&
            ((f.RequesterId == currentUserId && f.AddresseeId == request.ReceiverId) ||
             (f.RequesterId == request.ReceiverId && f.AddresseeId == currentUserId)));

        if (!areFriends)
            return StatusCode(403, new { message = "You can only message friends." });

        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            return BadRequest(new { message = "Message cannot be empty." });

        var message = new Message
        {
            SenderId = currentUserId,
            ReceiverId = request.ReceiverId,
            Content = content,
            CreatedAt = DateTime.UtcNow
        };

        _db.Messages.Add(message);
        await _db.SaveChangesAsync();

        await _db.Entry(message).Reference(m => m.Sender).LoadAsync();
        await _db.Entry(message).Reference(m => m.Receiver).LoadAsync();

        return Created("", MapMessageToDto(message, currentUserId));
    }

    /// <summary>
    /// Mark all messages from a specific sender as read.
    /// </summary>
    [HttpPut("read/{senderId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> MarkAsRead(int senderId)
    {
        var currentUserId = User.GetUserId();

        var unread = await _db.Messages
            .Where(m =>
                m.SenderId == senderId &&
                m.ReceiverId == currentUserId &&
                m.ReadAt == null)
            .ToListAsync();

        foreach (var m in unread)
            m.ReadAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>
    /// Mark a specific message as unread (flip ReadAt back to null).
    /// </summary>
    [HttpPut("unread/{messageId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> MarkAsUnread(int messageId)
    {
        var currentUserId = User.GetUserId();

        var message = await _db.Messages.FindAsync(messageId);
        if (message == null)
            return NotFound();

        if (message.ReceiverId != currentUserId)
            return Forbid();

        message.ReadAt = null;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>
    /// Total unread count across all conversations (for the nav badge).
    /// </summary>
    [HttpGet("unread-count")]
    [ProducesResponseType(typeof(int), StatusCodes.Status200OK)]
    public async Task<ActionResult<int>> GetUnreadCount()
    {
        var currentUserId = User.GetUserId();

        var count = await _db.Messages.CountAsync(m =>
            m.ReceiverId == currentUserId && m.ReadAt == null);

        return Ok(count);
    }

    // ───────────────────────────────────────────────
    private static MessageResponse MapMessageToDto(Message m, int currentUserId) => new()
    {
        Id = m.Id,
        Content = m.Content,
        CreatedAt = m.CreatedAt,
        ReadAt = m.ReadAt,
        IsMine = m.SenderId == currentUserId,
        Sender = m.Sender == null ? new UserPublicDto() : new UserPublicDto
        {
            Id = m.Sender.Id,
            Username = m.Sender.Username,
            DisplayName = m.Sender.DisplayName,
            Status = m.Sender.Status,
            AvatarUrl = m.Sender.AvatarUrl,
            CreatedAt = m.Sender.CreatedAt
        },
        Receiver = m.Receiver == null ? new UserPublicDto() : new UserPublicDto
        {
            Id = m.Receiver.Id,
            Username = m.Receiver.Username,
            DisplayName = m.Receiver.DisplayName,
            Status = m.Receiver.Status,
            AvatarUrl = m.Receiver.AvatarUrl,
            CreatedAt = m.Receiver.CreatedAt
        }
    };
}