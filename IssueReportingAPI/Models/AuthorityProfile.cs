using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IssueReportingAPI.Models
{
    public class AuthorityProfile
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required]
        [MaxLength(100)]
        public string AuthorityType { get; set; } = string.Empty; // RDA, CEB, NWS&DB, etc.

        [Required]
        [MaxLength(100)]
        public string District { get; set; } = string.Empty; // Colombo, Gampaha, etc.

        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = string.Empty; // Road, Water, Streetlight, Trash, Pests & Insects, Other, All

        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;
    }
}
