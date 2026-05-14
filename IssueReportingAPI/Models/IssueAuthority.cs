using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IssueReportingAPI.Models
{
    public class IssueAuthority
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int IssueId { get; set; }

        [Required]
        public int AuthorityUserId { get; set; }

        [MaxLength(1000)]
        public string? Note { get; set; }

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Assigned"; // Assigned, InProgress, Resolved

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        [ForeignKey("IssueId")]
        public virtual Issue Issue { get; set; } = null!;

        [ForeignKey("AuthorityUserId")]
        public virtual User AuthorityUser { get; set; } = null!;
    }
}
