using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IssueReportingAPI.Models
{
    public class StatusHistory
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int IssueId { get; set; }

        [MaxLength(50)]
        public string OldStatus { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string NewStatus { get; set; } = string.Empty;

        [Required]
        public int ChangedBy { get; set; }

        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(500)]
        public string? Note { get; set; }

        // Navigation properties
        [ForeignKey("IssueId")]
        public virtual Issue Issue { get; set; } = null!;

        [ForeignKey("ChangedBy")]
        public virtual User User { get; set; } = null!;
    }
}
