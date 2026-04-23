using Bonfyre.Api.Data;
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
public class UsersController : ControllerBase
{
    private readonly BonfyreDbContext _db;

    public UsersController(BonfyreDbContext db)
    {
        _db = db;
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(UserPublicDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserPublicDto>> GetById(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null)
            return NotFound(new { message = "User not found" });

        var friendCount = await CountFriends(id);
        var postCount = await CountPosts(id);
        return Ok(MapToPublicDto(user, friendCount, postCount));
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(IEnumerable<UserPublicDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<UserPublicDto>>> Search([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q) || q.Length < 2)
            return Ok(Array.Empty<UserPublicDto>());

        var currentUserId = User.GetUserId();
        var query = q.Trim().ToLower();

        var users = await _db.Users
            .Where(u => u.Id != currentUserId)
            .Where(u =>
                u.Username.ToLower().Contains(query) ||
                (u.DisplayName != null && u.DisplayName.ToLower().Contains(query))
            )
            .OrderBy(u => u.Username)
            .Take(20)
            .ToListAsync();

        var dtos = users.Select(u => MapToPublicDto(u, 0, 0)).ToList();
        return Ok(dtos);
    }

    [HttpGet("suggestions")]
    [ProducesResponseType(typeof(IEnumerable<UserPublicDto>), StatusCodes.Status200OK)]
public async Task<ActionResult<IEnumerable<UserPublicDto>>> Suggestions([FromQuery] int limit = 5)
    {
     var currentUserId = User.GetUserId();
     limit = Math.Clamp(limit, 1, 20);

     // Exclude anyone with ANY existing friendship (pending, accepted, or rejected)
     // so we don't suggest users who already have a relationship with the current user.
     var connectedUserIds = await _db.Friendships
        .Where(f => f.RequesterId == currentUserId || f.AddresseeId == currentUserId)
        .Select(f => f.RequesterId == currentUserId ? f.AddresseeId : f.RequesterId)
        .Distinct()
        .ToListAsync();

        var excludedIds = new HashSet<int>(connectedUserIds) { currentUserId };

     var users = await _db.Users
        .Where(u => !excludedIds.Contains(u.Id))
        .OrderByDescending(u => u.CreatedAt)
        .Take(limit)
        .ToListAsync();

     var dtos = users.Select(u => MapToPublicDto(u, 0, 0)).ToList();
        return Ok(dtos);
    }

    [HttpPut("me")]
    [ProducesResponseType(typeof(UserPublicDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserPublicDto>> UpdateMe([FromBody] UpdateUserRequest request)
    {
        var userId = User.GetUserId();
        var user = await _db.Users.FindAsync(userId);

        if (user == null)
            return Unauthorized(new { message = "User not found" });

        if (request.DisplayName != null)
            user.DisplayName = string.IsNullOrWhiteSpace(request.DisplayName)
                ? user.Username
                : request.DisplayName.Trim();

        if (request.Bio != null)
            user.Bio = string.IsNullOrWhiteSpace(request.Bio) ? null : request.Bio.Trim();

        if (request.Status != null)
            user.Status = request.Status;

        if (request.AvatarUrl != null)
            user.AvatarUrl = string.IsNullOrWhiteSpace(request.AvatarUrl) ? null : request.AvatarUrl.Trim();

        if (request.BannerUrl != null)
            user.BannerUrl = string.IsNullOrWhiteSpace(request.BannerUrl) ? null : request.BannerUrl.Trim();

        await _db.SaveChangesAsync();

        var friendCount = await CountFriends(userId);
        var postCount = await CountPosts(userId);
        return Ok(MapToPublicDto(user, friendCount, postCount));
    }

    [HttpDelete("me/avatar")]
    [ProducesResponseType(typeof(UserPublicDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<UserPublicDto>> RemoveAvatar()
    {
        var userId = User.GetUserId();
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return Unauthorized();

        user.AvatarUrl = null;
        await _db.SaveChangesAsync();

        var friendCount = await CountFriends(userId);
        var postCount = await CountPosts(userId);
        return Ok(MapToPublicDto(user, friendCount, postCount));
    }

    [HttpDelete("me/banner")]
    [ProducesResponseType(typeof(UserPublicDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<UserPublicDto>> RemoveBanner()
    {
        var userId = User.GetUserId();
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return Unauthorized();

        user.BannerUrl = null;
        await _db.SaveChangesAsync();

        var friendCount = await CountFriends(userId);
        var postCount = await CountPosts(userId);
        return Ok(MapToPublicDto(user, friendCount, postCount));
    }

    // ─── Helpers ─────────────────────────────────────────

    private async Task<int> CountFriends(int userId)
    {
        return await _db.Friendships
            .CountAsync(f =>
                (f.RequesterId == userId || f.AddresseeId == userId) &&
                f.Status == "accepted");
    }

    private async Task<int> CountPosts(int userId)
    {
        return await _db.Posts.CountAsync(p => p.AuthorId == userId);
    }

    private static UserPublicDto MapToPublicDto(User user, int friendCount, int postCount) => new()
    {
        Id = user.Id,
        Username = user.Username,
        DisplayName = user.DisplayName,
        Bio = user.Bio,
        Status = user.Status,
        AvatarUrl = user.AvatarUrl,
        BannerUrl = user.BannerUrl,
        CreatedAt = user.CreatedAt,
        FriendCount = friendCount,
        PostCount = postCount
    };
}