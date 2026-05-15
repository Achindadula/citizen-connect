namespace IssueReportingAPI.DTOs
{
    public class IssueAuthorityDto
    {
        public int Id { get; set; }
        public int IssueId { get; set; }
        public string IssueTitle { get; set; } = string.Empty;
        public string IssueCategory { get; set; } = string.Empty;
        public string IssueStatus { get; set; } = string.Empty;
        public string IssueAddress { get; set; } = string.Empty;
        public int AuthorityUserId { get; set; }
        public string AuthorityName { get; set; } = string.Empty;
        public string AuthorityEmail { get; set; } = string.Empty;
        public string AuthorityType { get; set; } = string.Empty;
        public string AuthorityDistrict { get; set; } = string.Empty;
        public string? Note { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime AssignedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class AssignAuthorityDto
    {
        public int AuthorityUserId { get; set; }
        public string? Note { get; set; }
    }

    public class UpdateAuthorityStatusDto
    {
        public string Status { get; set; } = string.Empty;
        public string? Note { get; set; }
    }
}
