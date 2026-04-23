using Bonfyre.Api.Data;
using Bonfyre.Api.DTOs.Posts;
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
public class PostsController : ControllerBase
{
    private readonly BonfyreDbContext _db;

    public PostsController(BonfyreDbContext db)
    {
        _db = db;
    }

    // ─────────────────────────────────────────────────
    // Posts
    // ─────────────────────────────────────────────────

    /// <summary>
    /// Feed: posts from you + your friends, newest first.
    /// </summary>
    [HttpGet("feed")]
    [ProducesResponseType(typeof(IEnumerable<PostResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<PostResponse>>> Feed(
        [FromQuery] int take = 50,
        [FromQuery] int skip = 0)
    {
        var currentUserId = User.GetUserId();
        take = Math.Clamp(take, 1, 100);
        skip = Math.Max(0, skip);

        // Get friend IDs (accepted only)
        var friendIds = await _db.Friendships
            .Where(f => f.Status == "accepted" &&
                (f.RequesterId == currentUserId || f.AddresseeId == currentUserId))
            .Select(f => f.RequesterId == currentUserId ? f.AddresseeId : f.RequesterId)
            .ToListAsync();

        var authorIds = new HashSet<int>(friendIds) { currentUserId };

        var posts = await _db.Posts
            .Include(p => p.Author)
            .Where(p => authorIds.Contains(p.AuthorId))
            .OrderByDescending(p => p.CreatedAt)
            .Skip(skip)
            .Take(take)
            .ToListAsync();

        var dtos = await BuildPostResponses(posts, currentUserId);
        return Ok(dtos);
    }

    /// <summary>
    /// All posts by a specific user, newest first. Used on profile pages.
    /// </summary>
    [HttpGet("user/{userId:int}")]
    [ProducesResponseType(typeof(IEnumerable<PostResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<PostResponse>>> GetByUser(
        int userId,
        [FromQuery] int take = 50,
        [FromQuery] int skip = 0)
    {
        var currentUserId = User.GetUserId();
        take = Math.Clamp(take, 1, 100);
        skip = Math.Max(0, skip);

        var posts = await _db.Posts
            .Include(p => p.Author)
            .Where(p => p.AuthorId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Skip(skip)
            .Take(take)
            .ToListAsync();

        var dtos = await BuildPostResponses(posts, currentUserId);
        return Ok(dtos);
    }

    /// <summary>
    /// Single post by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(PostResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PostResponse>> GetById(int id)
    {
        var currentUserId = User.GetUserId();

        var post = await _db.Posts
            .Include(p => p.Author)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (post == null)
            return NotFound(new { message = "Post not found" });

        var responses = await BuildPostResponses(new[] { post }, currentUserId);
        return Ok(responses.First());
    }

    /// <summary>
    /// Create a new post.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(PostResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PostResponse>> Create([FromBody] CreatePostRequest request)
    {
        var currentUserId = User.GetUserId();

        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            return BadRequest(new { message = "Content cannot be empty" });

        var post = new Post
        {
            AuthorId = currentUserId,
            Content = content,
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _db.Posts.Add(post);
        await _db.SaveChangesAsync();

        await _db.Entry(post).Reference(p => p.Author).LoadAsync();

        var responses = await BuildPostResponses(new[] { post }, currentUserId);
        return CreatedAtAction(nameof(GetById), new { id = post.Id }, responses.First());
    }

    /// <summary>
    /// Edit your own post's content and/or image.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(PostResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PostResponse>> Update(int id, [FromBody] UpdatePostRequest request)
    {
        var currentUserId = User.GetUserId();

        var post = await _db.Posts
            .Include(p => p.Author)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (post == null)
            return NotFound(new { message = "Post not found" });

        if (post.AuthorId != currentUserId)
            return Forbid();

        if (request.Content != null)
        {
            var content = request.Content.Trim();
            if (string.IsNullOrWhiteSpace(content))
                return BadRequest(new { message = "Content cannot be empty" });
            post.Content = content;
        }

        if (request.RemoveImage)
        {
            post.ImageUrl = null;
        }
        else if (!string.IsNullOrWhiteSpace(request.ImageUrl))
        {
            post.ImageUrl = request.ImageUrl.Trim();
        }

        post.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var responses = await BuildPostResponses(new[] { post }, currentUserId);
        return Ok(responses.First());
    }

    /// <summary>
    /// Delete your own post (cascades to comments + likes).
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        var currentUserId = User.GetUserId();

        var post = await _db.Posts.FindAsync(id);
        if (post == null)
            return NotFound(new { message = "Post not found" });

        if (post.AuthorId != currentUserId)
            return Forbid();

        _db.Posts.Remove(post);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    // ─────────────────────────────────────────────────
    // Likes
    // ─────────────────────────────────────────────────

    /// <summary>
    /// Toggle like on a post (like if not liked, unlike if already liked).
    /// Returns updated post with new like count and likedByMe flag.
    /// </summary>
    [HttpPost("{id:int}/like")]
    [ProducesResponseType(typeof(PostResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PostResponse>> ToggleLike(int id)
    {
        var currentUserId = User.GetUserId();

        var post = await _db.Posts
            .Include(p => p.Author)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (post == null)
            return NotFound(new { message = "Post not found" });

        var existing = await _db.PostLikes
            .FirstOrDefaultAsync(l => l.PostId == id && l.UserId == currentUserId);

        if (existing != null)
        {
            _db.PostLikes.Remove(existing);
        }
        else
        {
            _db.PostLikes.Add(new PostLike
            {
                PostId = id,
                UserId = currentUserId,
                CreatedAt = DateTime.UtcNow
            });
        }

        await _db.SaveChangesAsync();

        var responses = await BuildPostResponses(new[] { post }, currentUserId);
        return Ok(responses.First());
    }

    // ─────────────────────────────────────────────────
    // Comments
    // ─────────────────────────────────────────────────

    /// <summary>
    /// Get all comments for a post, oldest first.
    /// </summary>
    [HttpGet("{id:int}/comments")]
    [ProducesResponseType(typeof(IEnumerable<CommentResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IEnumerable<CommentResponse>>> GetComments(int id)
    {
        var postExists = await _db.Posts.AnyAsync(p => p.Id == id);
        if (!postExists)
            return NotFound(new { message = "Post not found" });

        var comments = await _db.Comments
            .Include(c => c.Author)
            .Where(c => c.PostId == id)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync();

        var dtos = comments.Select(MapCommentToDto).ToList();
        return Ok(dtos);
    }

    /// <summary>
    /// Add a comment to a post.
    /// </summary>
    [HttpPost("{id:int}/comment")]
    [ProducesResponseType(typeof(CommentResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CommentResponse>> AddComment(
        int id,
        [FromBody] CreateCommentRequest request)
    {
        var currentUserId = User.GetUserId();

        var postExists = await _db.Posts.AnyAsync(p => p.Id == id);
        if (!postExists)
            return NotFound(new { message = "Post not found" });

        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            return BadRequest(new { message = "Comment cannot be empty" });

        var comment = new Comment
        {
            PostId = id,
            AuthorId = currentUserId,
            Content = content,
            CreatedAt = DateTime.UtcNow
        };

        _db.Comments.Add(comment);
        await _db.SaveChangesAsync();

        await _db.Entry(comment).Reference(c => c.Author).LoadAsync();

        return Created("", MapCommentToDto(comment));
    }

    /// <summary>
    /// Delete your own comment.
    /// </summary>
    [HttpDelete("{id:int}/comment/{commentId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteComment(int id, int commentId)
    {
        var currentUserId = User.GetUserId();

        var comment = await _db.Comments.FindAsync(commentId);
        if (comment == null || comment.PostId != id)
            return NotFound(new { message = "Comment not found" });

        if (comment.AuthorId != currentUserId)
            return Forbid();

        _db.Comments.Remove(comment);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    // ─────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────

    private async Task<List<PostResponse>> BuildPostResponses(IEnumerable<Post> posts, int currentUserId)
    {
        var postList = posts.ToList();
        if (postList.Count == 0) return new List<PostResponse>();

        var postIds = postList.Select(p => p.Id).ToList();

        // Fetch all like counts in one query
        var likeCounts = await _db.PostLikes
            .Where(l => postIds.Contains(l.PostId))
            .GroupBy(l => l.PostId)
            .Select(g => new { PostId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.PostId, x => x.Count);

        // Which of these posts does the current user like?
        var likedByMeSet = await _db.PostLikes
            .Where(l => postIds.Contains(l.PostId) && l.UserId == currentUserId)
            .Select(l => l.PostId)
            .ToListAsync();
        var likedByMe = new HashSet<int>(likedByMeSet);

        // Comment counts
        var commentCounts = await _db.Comments
            .Where(c => postIds.Contains(c.PostId))
            .GroupBy(c => c.PostId)
            .Select(g => new { PostId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.PostId, x => x.Count);

        return postList.Select(p => new PostResponse
        {
            Id = p.Id,
            Content = p.Content,
            ImageUrl = p.ImageUrl,
            CreatedAt = p.CreatedAt,
            UpdatedAt = p.UpdatedAt,
            Author = p.Author == null ? new UserPublicDto() : new UserPublicDto
            {
                Id = p.Author.Id,
                Username = p.Author.Username,
                DisplayName = p.Author.DisplayName,
                Status = p.Author.Status,
                AvatarUrl = p.Author.AvatarUrl,
                BannerUrl = p.Author.BannerUrl,
                CreatedAt = p.Author.CreatedAt
            },
            LikeCount = likeCounts.GetValueOrDefault(p.Id, 0),
            CommentCount = commentCounts.GetValueOrDefault(p.Id, 0),
            LikedByMe = likedByMe.Contains(p.Id)
        }).ToList();
    }

    private static CommentResponse MapCommentToDto(Comment c) => new()
    {
        Id = c.Id,
        PostId = c.PostId,
        Content = c.Content,
        CreatedAt = c.CreatedAt,
        Author = c.Author == null ? new UserPublicDto() : new UserPublicDto
        {
            Id = c.Author.Id,
            Username = c.Author.Username,
            DisplayName = c.Author.DisplayName,
            Status = c.Author.Status,
            AvatarUrl = c.Author.AvatarUrl,
            CreatedAt = c.Author.CreatedAt
        }
    };
}