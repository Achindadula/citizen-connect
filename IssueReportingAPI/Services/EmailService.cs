using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace IssueReportingAPI.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration config, ILogger<EmailService> logger)
        {
            _config = config;
            _logger = logger;
        }

        public async Task SendAuthorityWelcomeAsync(string toEmail, string fullName, string password)
        {
            var subject = "Welcome to IssueReport SL — Your Authority Account";
            var body = $@"
<!DOCTYPE html>
<html>
<body style=""font-family:Arial,sans-serif;background:#f4f6f9;margin:0;padding:0;"">
  <div style=""max-width:560px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);"">
    <div style=""background:#6d28d9;padding:28px 32px;"">
      <h1 style=""color:#fff;margin:0;font-size:22px;"">IssueReport SL</h1>
      <p style=""color:#ddd6fe;margin:4px 0 0;font-size:13px;"">Citizen Issue Reporting Platform</p>
    </div>
    <div style=""padding:32px;"">
      <h2 style=""color:#1e1b4b;margin-top:0;"">Welcome, {fullName}!</h2>
      <p style=""color:#374151;"">You have been added as an <strong>Authority</strong> on the IssueReport SL platform. You can now log in and manage issues assigned to you.</p>
      <div style=""background:#f5f3ff;border:1px solid #ddd6fe;border-radius:8px;padding:20px;margin:24px 0;"">
        <p style=""margin:0 0 8px;color:#6d28d9;font-weight:600;"">Your Login Credentials</p>
        <p style=""margin:4px 0;color:#374151;""><strong>Email:</strong> {toEmail}</p>
        <p style=""margin:4px 0;color:#374151;""><strong>Password:</strong> <code style=""background:#ede9fe;padding:2px 6px;border-radius:4px;font-size:14px;"">{password}</code></p>
      </div>
      <p style=""color:#ef4444;font-size:13px;"">Please change your password after your first login.</p>
      <p style=""color:#6b7280;font-size:13px;margin-bottom:0;"">If you have any questions, contact the system administrator.</p>
    </div>
    <div style=""background:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;"">
      <p style=""color:#9ca3af;font-size:12px;margin:0;"">IssueReport SL &mdash; This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>";

            await SendAsync(toEmail, fullName, subject, body);
        }

        public async Task SendIssueAssignedToAuthorityAsync(string toEmail, string authorityName, string issueTitle, string issueCategory, string issueAddress, int issueId)
        {
            var subject = $"New Issue Assigned: {issueTitle}";
            var body = $@"
<!DOCTYPE html>
<html>
<body style=""font-family:Arial,sans-serif;background:#f4f6f9;margin:0;padding:0;"">
  <div style=""max-width:560px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);"">
    <div style=""background:#6d28d9;padding:28px 32px;"">
      <h1 style=""color:#fff;margin:0;font-size:22px;"">IssueReport SL</h1>
      <p style=""color:#ddd6fe;margin:4px 0 0;font-size:13px;"">New Assignment Notification</p>
    </div>
    <div style=""padding:32px;"">
      <h2 style=""color:#1e1b4b;margin-top:0;"">Hello, {authorityName}!</h2>
      <p style=""color:#374151;"">A new issue has been assigned to you. Please review the details and begin addressing it at your earliest convenience.</p>
      <div style=""background:#f5f3ff;border:1px solid #ddd6fe;border-radius:8px;padding:20px;margin:24px 0;"">
        <p style=""margin:0 0 12px;color:#6d28d9;font-weight:600;"">Issue Details</p>
        <table style=""width:100%;border-collapse:collapse;"">
          <tr><td style=""color:#6b7280;font-size:13px;padding:4px 0;width:100px;"">Title</td><td style=""color:#111827;font-size:13px;font-weight:600;padding:4px 0;"">{issueTitle}</td></tr>
          <tr><td style=""color:#6b7280;font-size:13px;padding:4px 0;"">Category</td><td style=""color:#111827;font-size:13px;padding:4px 0;"">{issueCategory}</td></tr>
          <tr><td style=""color:#6b7280;font-size:13px;padding:4px 0;"">Address</td><td style=""color:#111827;font-size:13px;padding:4px 0;"">{(string.IsNullOrEmpty(issueAddress) ? "Not specified" : issueAddress)}</td></tr>
          <tr><td style=""color:#6b7280;font-size:13px;padding:4px 0;"">Issue #</td><td style=""color:#111827;font-size:13px;padding:4px 0;"">#{issueId}</td></tr>
        </table>
      </div>
      <p style=""color:#374151;font-size:13px;"">Log in to the platform to view the full issue and update its status as you progress.</p>
    </div>
    <div style=""background:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;"">
      <p style=""color:#9ca3af;font-size:12px;margin:0;"">IssueReport SL &mdash; This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>";

            await SendAsync(toEmail, authorityName, subject, body);
        }

        public async Task SendIssueAssignedToAdminAsync(string adminEmail, string adminName, string issueTitle, string authorityName, int issueId)
        {
            var subject = $"Issue #{issueId} Assigned to Authority";
            var body = $@"
<!DOCTYPE html>
<html>
<body style=""font-family:Arial,sans-serif;background:#f4f6f9;margin:0;padding:0;"">
  <div style=""max-width:560px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);"">
    <div style=""background:#1d4ed8;padding:28px 32px;"">
      <h1 style=""color:#fff;margin:0;font-size:22px;"">IssueReport SL</h1>
      <p style=""color:#bfdbfe;margin:4px 0 0;font-size:13px;"">Assignment Confirmation</p>
    </div>
    <div style=""padding:32px;"">
      <h2 style=""color:#1e1b4b;margin-top:0;"">Assignment Confirmed</h2>
      <p style=""color:#374151;"">Issue <strong>""{issueTitle}""</strong> (#{issueId}) has been successfully assigned to authority <strong>{authorityName}</strong>. They have been notified by email.</p>
      <div style=""background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:16px;margin:24px 0;"">
        <p style=""margin:0;color:#1d4ed8;font-size:13px;"">The issue status has been updated to <strong>Assigned</strong>.</p>
      </div>
    </div>
    <div style=""background:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;"">
      <p style=""color:#9ca3af;font-size:12px;margin:0;"">IssueReport SL &mdash; This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>";

            await SendAsync(adminEmail, adminName, subject, body);
        }

        private async Task SendAsync(string toEmail, string toName, string subject, string htmlBody)
        {
            var smtpHost = _config["Email:SmtpHost"];
            var smtpPort = int.Parse(_config["Email:SmtpPort"] ?? "587");
            var smtpUser = _config["Email:SmtpUser"];
            var smtpPass = _config["Email:SmtpPass"];
            var fromEmail = _config["Email:FromEmail"] ?? smtpUser;
            var fromName = _config["Email:FromName"] ?? "IssueReport SL";

            if (string.IsNullOrEmpty(smtpHost) || string.IsNullOrEmpty(smtpUser) || string.IsNullOrEmpty(smtpPass))
            {
                _logger.LogWarning("Email not configured — skipping send to {Email}", toEmail);
                return;
            }

            try
            {
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(fromName, fromEmail));
                message.To.Add(new MailboxAddress(toName, toEmail));
                message.Subject = subject;
                message.Body = new TextPart("html") { Text = htmlBody };

                using var smtp = new SmtpClient();
                await smtp.ConnectAsync(smtpHost, smtpPort, SecureSocketOptions.StartTls);
                await smtp.AuthenticateAsync(smtpUser, smtpPass);
                await smtp.SendAsync(message);
                await smtp.DisconnectAsync(true);

                _logger.LogInformation("Email sent to {Email}: {Subject}", toEmail, subject);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
            }
        }
    }
}
