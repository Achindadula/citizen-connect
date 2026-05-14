using Microsoft.EntityFrameworkCore;
using IssueReportingAPI.Models;

namespace IssueReportingAPI.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Issue> Issues { get; set; }
        public DbSet<StatusHistory> StatusHistories { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<Announcement> Announcements { get; set; }
        public DbSet<Feedback> Feedbacks { get; set; }
        public DbSet<IssueAuthority> IssueAuthorities { get; set; }
        public DbSet<AuthorityProfile> AuthorityProfiles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure User-Issue relationship (Reporter)
            modelBuilder.Entity<Issue>()
                .HasOne(i => i.User)
                .WithMany(u => u.ReportedIssues)
                .HasForeignKey(i => i.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure User-Issue relationship (Assigned Officer)
            modelBuilder.Entity<Issue>()
                .HasOne(i => i.AssignedOfficer)
                .WithMany(u => u.AssignedIssues)
                .HasForeignKey(i => i.AssignedOfficerId)
                .OnDelete(DeleteBehavior.SetNull);

            // Configure AuthorityProfile relationship
            modelBuilder.Entity<AuthorityProfile>()
                .HasOne(ap => ap.User)
                .WithOne(u => u.AuthorityProfile)
                .HasForeignKey<AuthorityProfile>(ap => ap.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure IssueAuthority relationships
            modelBuilder.Entity<IssueAuthority>()
                .HasOne(ia => ia.Issue)
                .WithMany(i => i.IssueAuthorities)
                .HasForeignKey(ia => ia.IssueId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<IssueAuthority>()
                .HasOne(ia => ia.AuthorityUser)
                .WithMany(u => u.IssueAuthorities)
                .HasForeignKey(ia => ia.AuthorityUserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure unique email for users
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Seed initial admin user
            // Email: achindadulsara58@gmail.com
            // Password: Achinda@123
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1000,
                    FullName = "System Administrator",
                    Email = "achindadulsara58@gmail.com",
                    PasswordHash = "$2b$11$7.2P467X43QMfM1nR1l9IOZ4X5PG7pDrPTz2/goRqmIgdNJDGL01O",
                    Role = "Admin",
                    PhoneNumber = "0771234567",
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        }
    }
}
