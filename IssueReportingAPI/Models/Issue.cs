using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IssueReportingAPI.Models
{
    public class Issue
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = string.Empty; // Road, Trash, Water, Streetlight, Other

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Pending"; // Pending, InProgress, Resolved, Rejected

        public string? PhotoUrls { get; set; } // comma-separated list of file paths

        public double Latitude { get; set; }

        public double Longitude { get; set; }

        [MaxLength(500)]
        public string Address { get; set; } = string.Empty;

        [Required]
        public int UserId { get; set; }

        public int? AssignedOfficerId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;

        [ForeignKey("AssignedOfficerId")]
        public virtual User? AssignedOfficer { get; set; }

        public virtual ICollection<StatusHistory> StatusHistories { get; set; } = new List<StatusHistory>();
        public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();
        public virtual ICollection<Feedback> Feedbacks { get; set; } = new List<Feedback>();
        public virtual ICollection<IssueAuthority> IssueAuthorities { get; set; } = new List<IssueAuthority>();
    }
}
