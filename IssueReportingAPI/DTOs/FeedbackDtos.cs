namespace IssueReportingAPI.DTOs
{
    public class FeedbackDto
    {
        public int Id { get; set; }
        public int IssueId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateFeedbackDto
    {
        public int IssueId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
