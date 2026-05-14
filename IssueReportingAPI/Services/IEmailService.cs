namespace IssueReportingAPI.Services
{
    public interface IEmailService
    {
        Task SendAuthorityWelcomeAsync(string toEmail, string fullName, string password);
        Task SendIssueAssignedToAuthorityAsync(string toEmail, string authorityName, string issueTitle, string issueCategory, string issueAddress, int issueId);
        Task SendIssueAssignedToAdminAsync(string adminEmail, string adminName, string issueTitle, string authorityName, int issueId);
    }
}
