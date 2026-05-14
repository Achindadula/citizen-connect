namespace IssueReportingAPI.DTOs
{
    public class IssueDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public List<string> PhotoUrls { get; set; } = new List<string>();
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Address { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int? AssignedOfficerId { get; set; }
        public string? AssignedOfficerName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public List<StatusHistoryDto> StatusHistories { get; set; } = new List<StatusHistoryDto>();
        public List<IssueAuthorityDto> Authorities { get; set; } = new List<IssueAuthorityDto>();
    }

    public class StatusHistoryDto
    {
        public int Id { get; set; }
        public string OldStatus { get; set; } = string.Empty;
        public string NewStatus { get; set; } = string.Empty;
        public int ChangedBy { get; set; }
        public string ChangedByName { get; set; } = string.Empty;
        public DateTime ChangedAt { get; set; }
        public string? Note { get; set; }
    }

    public class CreateIssueDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Address { get; set; } = string.Empty;
    }

    public class UpdateIssueStatusDto
    {
        public string Status { get; set; } = string.Empty;
        public int? AssignedOfficerId { get; set; }
        public string? Note { get; set; }
    }
}
