using Bonfyre.Api.Data;
using Bonfyre.Api.DTOs.Friends;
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
public class FriendsController : ControllerBase
{
    private readonly BonfyreDbContext _db;

    public FriendsController(BonfyreDbContext db)
    {
        _db = db;
    }

    [HttpPost("request")]
    [ProducesResponseType(typeof(FriendshipDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FriendshipDto>> SendRequest([FromBody] SendRequestDto request)
    {
        var currentUserId = User.GetUserId();

        if (request.AddresseeId == currentUserId)
            return BadRequest(new { message = "You can't send a friend request to yourself." });

        var addressee = await _db.Users.FindAsync(request.AddresseeId);
        if (addressee == null)
            return BadRequest(new { message = "That user doesn't exist." });

        var existing = await _db.Friendships
            .FirstOrDefaultAsync(f =>
                (f.RequesterId == currentUserId && f.AddresseeId == request.AddresseeId) ||
                (f.RequesterId == request.AddresseeId && f.AddresseeId == currentUserId));

        if (existing != null)
        {
            if (existing.Status == "accepted")
                return Conflict(new { message = "You're already friends." });
            if (existing.Status == "pending")
                return Conflict(new { message = "A friend request is already pending." });

            existing.RequesterId = currentUserId;
            existing.AddresseeId = request.AddresseeId;
            existing.Status = "pending";
            existing.CreatedAt = DateTime.UtcNow;
            existing.RespondedAt = null;
            await _db.SaveChangesAsync();

            return Created("", await BuildFriendshipDto(existing, currentUserId));
        }

        var friendship = new Friendship
        {
            RequesterId = currentUserId,
            AddresseeId = request.AddresseeId,
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        _db.Friendships.Add(friendship);
        await _db.SaveChangesAsync();

        return Created("", await BuildFriendshipDto(friendship, currentUserId));
    }

    [HttpPost("{friendshipId:int}/accept")]
    [ProducesResponseType(typeof(FriendshipDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<FriendshipDto>> Accept(int friendshipId)
    {
        var currentUserId = User.GetUserId();

        var friendship = await _db.Friendships.FindAsync(friendshipId);
        if (friendship == null)
            return NotFound(new { message = "Friend request not found." });

        if (friendship.AddresseeId != currentUserId)
            return Forbid();

        if (friendship.Status != "pending")
            return BadRequest(new { message = "This request has already been handled." });

        friendship.Status = "accepted";
        friendship.RespondedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(await BuildFriendshipDto(friendship, currentUserId));
    }

    [HttpDelete("{friendshipId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> Delete(int friendshipId)
    {
        var currentUserId = User.GetUserId();

        var friendship = await _db.Friendships.FindAsync(friendshipId);
        if (friendship == null)
            return NotFound(new { message = "Friendship not found." });

        if (friendship.RequesterId != currentUserId &&
            friendship.AddresseeId != currentUserId)
        {
            return Forbid();
        }

        _db.Friendships.Remove(friendship);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<FriendshipDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FriendshipDto>>> ListFriends()
    {
        var currentUserId = User.GetUserId();

        var friendships = await _db.Friendships
            .Include(f => f.Requester)
            .Include(f => f.Addressee)
            .Where(f =>
                (f.RequesterId == currentUserId || f.AddresseeId == currentUserId) &&
                f.Status == "accepted")
            .OrderByDescending(f => f.RespondedAt)
            .ToListAsync();

        var dtos = friendships
            .Select(f => BuildFriendshipDtoSync(f, currentUserId))
            .ToList();

        return Ok(dtos);
    }

    [HttpGet("requests")]
    [ProducesResponseType(typeof(IEnumerable<FriendshipDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FriendshipDto>>> ListPendingRequests()
    {
        var currentUserId = User.GetUserId();

        var friendships = await _db.Friendships
            .Include(f => f.Requester)
            .Include(f => f.Addressee)
            .Where(f =>
                (f.RequesterId == currentUserId || f.AddresseeId == currentUserId) &&
                f.Status == "pending")
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        var dtos = friendships
            .Select(f => BuildFriendshipDtoSync(f, currentUserId))
            .ToList();

        return Ok(dtos);
    }

    [HttpGet("status/{otherUserId:int}")]
    [ProducesResponseType(typeof(RelationshipDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<RelationshipDto>> GetRelationship(int otherUserId)
    {
        var currentUserId = User.GetUserId();

        if (otherUserId == currentUserId)
            return Ok(new RelationshipDto { State = "self" });

        var friendship = await _db.Friendships
            .FirstOrDefaultAsync(f =>
                (f.RequesterId == currentUserId && f.AddresseeId == otherUserId) ||
                (f.RequesterId == otherUserId && f.AddresseeId == currentUserId));

        if (friendship == null)
            return Ok(new RelationshipDto { State = "none" });

        if (friendship.Status == "accepted")
            return Ok(new RelationshipDto { State = "friends", FriendshipId = friendship.Id });

        if (friendship.Status == "pending")
        {
            var direction = friendship.RequesterId == currentUserId
                ? "pending_outgoing"
                : "pending_incoming";
            return Ok(new RelationshipDto { State = direction, FriendshipId = friendship.Id });
        }

        return Ok(new RelationshipDto { State = "none" });
    }

    private async Task<FriendshipDto> BuildFriendshipDto(Friendship f, int currentUserId)
    {
        if (f.Requester == null || f.Addressee == null)
        {
            await _db.Entry(f).Reference(x => x.Requester).LoadAsync();
            await _db.Entry(f).Reference(x => x.Addressee).LoadAsync();
        }

        return BuildFriendshipDtoSync(f, currentUserId);
    }

    private static FriendshipDto BuildFriendshipDtoSync(Friendship f, int currentUserId)
    {
        var isRequester = f.RequesterId == currentUserId;
        var otherUser = isRequester ? f.Addressee : f.Requester;

        return new FriendshipDto
        {
            Id = f.Id,
            Status = f.Status,
            Direction = isRequester ? "outgoing" : "incoming",
            CreatedAt = f.CreatedAt,
            RespondedAt = f.RespondedAt,
            User = otherUser == null ? new UserPublicDto() : new UserPublicDto
            {
                Id = otherUser.Id,
                Username = otherUser.Username,
                DisplayName = otherUser.DisplayName,
                Bio = otherUser.Bio,
                Status = otherUser.Status,
                AvatarUrl = otherUser.AvatarUrl,
                BannerUrl = otherUser.BannerUrl,
                CreatedAt = otherUser.CreatedAt
            }
        };
    }
}