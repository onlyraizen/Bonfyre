using Bonfyre.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Bonfyre.Api.Data;

public class BonfyreDbContext : DbContext
{
    public BonfyreDbContext(DbContextOptions<BonfyreDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Ensure usernames and emails are unique
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
    }
}