using System.ComponentModel.DataAnnotations;

namespace IssueReportingAPI.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = "Citizen"; // Citizen, Officer, Admin, Authority

        [MaxLength(20)]
        public string? PhoneNumber { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual ICollection<Issue> ReportedIssues { get; set; } = new List<Issue>();
        public virtual ICollection<Issue> AssignedIssues { get; set; } = new List<Issue>();
        public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();
        public virtual ICollection<Feedback> Feedbacks { get; set; } = new List<Feedback>();
        public virtual ICollection<Announcement> Announcements { get; set; } = new List<Announcement>();
        public virtual ICollection<IssueAuthority> IssueAuthorities { get; set; } = new List<IssueAuthority>();
        public virtual AuthorityProfile? AuthorityProfile { get; set; }
    }
}
