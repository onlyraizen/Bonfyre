using Bonfyre.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Bonfyre.Api.Data;

public class BonfyreDbContext : DbContext
{
    public BonfyreDbContext(DbContextOptions<BonfyreDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Friendship> Friendships => Set<Friendship>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<PostLike> PostLikes => Set<PostLike>();
    public DbSet<Message> Messages => Set<Message>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>().HasIndex(u => u.Username).IsUnique();
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();

        // Friendship
        modelBuilder.Entity<Friendship>()
            .HasIndex(f => new { f.RequesterId, f.AddresseeId }).IsUnique();
        modelBuilder.Entity<Friendship>()
            .HasOne(f => f.Requester).WithMany().HasForeignKey(f => f.RequesterId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Friendship>()
            .HasOne(f => f.Addressee).WithMany().HasForeignKey(f => f.AddresseeId)
            .OnDelete(DeleteBehavior.Restrict);

        // Post
        modelBuilder.Entity<Post>()
            .HasOne(p => p.Author).WithMany().HasForeignKey(p => p.AuthorId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Post>().HasIndex(p => p.CreatedAt);

        // Comment
        modelBuilder.Entity<Comment>()
            .HasOne(c => c.Post).WithMany().HasForeignKey(c => c.PostId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Comment>()
            .HasOne(c => c.Author).WithMany().HasForeignKey(c => c.AuthorId)
            .OnDelete(DeleteBehavior.Restrict);

        // PostLike
        modelBuilder.Entity<PostLike>()
            .HasIndex(l => new { l.PostId, l.UserId }).IsUnique();
        modelBuilder.Entity<PostLike>()
            .HasOne(l => l.Post).WithMany().HasForeignKey(l => l.PostId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<PostLike>()
            .HasOne(l => l.User).WithMany().HasForeignKey(l => l.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Message
        modelBuilder.Entity<Message>()
            .HasOne(m => m.Sender).WithMany().HasForeignKey(m => m.SenderId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Message>()
            .HasOne(m => m.Receiver).WithMany().HasForeignKey(m => m.ReceiverId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Message>().HasIndex(m => m.CreatedAt);
        modelBuilder.Entity<Message>().HasIndex(m => new { m.SenderId, m.ReceiverId });
    }
}