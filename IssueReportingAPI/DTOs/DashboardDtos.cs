namespace IssueReportingAPI.DTOs
{
    public class DashboardStatsDto
    {
        public int TotalIssues { get; set; }
        public int PendingIssues { get; set; }
        public int InProgressIssues { get; set; }
        public int ResolvedIssues { get; set; }
        public int RejectedIssues { get; set; }
    }

    public class CategoryBreakdownDto
    {
        public string Category { get; set; } = string.Empty;
        public int Count { get; set; }
    }
}
