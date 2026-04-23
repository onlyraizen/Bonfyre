using Bonfyre.Api.Data;
using Bonfyre.Api.DTOs.Auth;
using Bonfyre.Api.Extensions;
using Bonfyre.Api.Models;
using Bonfyre.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Bonfyre.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly BonfyreDbContext _db;
    private readonly IPasswordService _passwordService;
    private readonly ITokenService _tokenService;

    public AuthController(
        BonfyreDbContext db,
        IPasswordService passwordService,
        ITokenService tokenService)
    {
        _db = db;
        _passwordService = passwordService;
        _tokenService = tokenService;
    }

    [HttpPost("register")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        var username = request.Username.Trim();
        var email = request.Email.Trim().ToLowerInvariant();

        var existingUser = await _db.Users
            .FirstOrDefaultAsync(u => u.Username == username || u.Email == email);

        if (existingUser != null)
        {
            if (existingUser.Username == username)
                return Conflict(new { message = "Username is already taken" });
            return Conflict(new { message = "Email is already registered" });
        }

        var user = new User
        {
            Username = username,
            Email = email,
            PasswordHash = _passwordService.HashPassword(request.Password),
            DisplayName = string.IsNullOrWhiteSpace(request.DisplayName) ? username : request.DisplayName.Trim(),
            Status = "online",
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = _tokenService.GenerateToken(user);

        return CreatedAtAction(nameof(Me), null, new AuthResponse
        {
            Token = token,
            User = await MapToDto(user)
        });
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        var identifier = request.UsernameOrEmail.Trim().ToLowerInvariant();

        var user = await _db.Users.FirstOrDefaultAsync(u =>
            u.Username.ToLower() == identifier ||
            u.Email.ToLower() == identifier);

        if (user == null || !_passwordService.VerifyPassword(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials" });

        user.Status = "online";
        await _db.SaveChangesAsync();

        var token = _tokenService.GenerateToken(user);

        return Ok(new AuthResponse
        {
            Token = token,
            User = await MapToDto(user)
        });
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Me()
    {
        var userId = User.GetUserId();

        var user = await _db.Users.FindAsync(userId);
        if (user == null)
            return Unauthorized(new { message = "User not found" });

        return Ok(await MapToDto(user));
    }

    private async Task<UserDto> MapToDto(User user)
    {
        var friendCount = await _db.Friendships
            .CountAsync(f =>
                (f.RequesterId == user.Id || f.AddresseeId == user.Id) &&
                f.Status == "accepted");

        var postCount = await _db.Posts.CountAsync(p => p.AuthorId == user.Id);

        return new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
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
}