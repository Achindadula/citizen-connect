namespace IssueReportingAPI.DTOs
{
    public class ResolutionTimeReportDto
    {
        public int ResolvedCount { get; set; }
        public double AverageHours { get; set; }
        public double MedianHours { get; set; }
        public double FastestHours { get; set; }
        public double SlowestHours { get; set; }
        public List<CategoryResolutionDto> ByCategory { get; set; } = new();
    }

    public class CategoryResolutionDto
    {
        public string Category { get; set; } = string.Empty;
        public int ResolvedCount { get; set; }
        public double AverageHours { get; set; }
    }

    public class AuthorityPerformanceDto
    {
        public int AuthorityId { get; set; }
        public string AuthorityName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string AuthorityType { get; set; } = string.Empty;
        public string District { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public int AssignedCount { get; set; }
        public int ResolvedCount { get; set; }
        public int InProgressCount { get; set; }
        public int PendingCount { get; set; }
        public double AverageResolutionHours { get; set; }
        public double AverageRating { get; set; }
        public int RatingCount { get; set; }
    }

    public class ReportFilterDto
    {
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public string? Category { get; set; }
    }

    public class CitizenEngagementReportDto
    {
        public List<CategoryEngagementDto> CategoryBreakdown { get; set; } = new();
        public List<TopReporterDto> TopReporters { get; set; } = new();
        public int TotalCitizens { get; set; }
        public int ReportingCitizens { get; set; }
    }

    public class CategoryEngagementDto
    {
        public string Category { get; set; } = string.Empty;
        public int TotalIssues { get; set; }
        public int UniqueReporters { get; set; }
        public int ResolvedCount { get; set; }
        public double ResolutionRate { get; set; }
    }

    public class TopReporterDto
    {
        public int UserId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int IssueCount { get; set; }
        public int ResolvedCount { get; set; }
    }

    public class SlaBreachReportDto
    {
        public int ThresholdDays { get; set; }
        public int TotalOpen { get; set; }
        public int BreachingCount { get; set; }
        public double BreachRate { get; set; }
        public List<SlaBreachItemDto> Items { get; set; } = new();
    }

    public class SlaBreachItemDto
    {
        public int IssueId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int DaysOpen { get; set; }
        public int DaysOverdue { get; set; }
        public string ReporterName { get; set; } = string.Empty;
        public string? AuthorityName { get; set; }
        public string? District { get; set; }
    }

    public class IssueLocationDto
    {
        public int IssueId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Address { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
