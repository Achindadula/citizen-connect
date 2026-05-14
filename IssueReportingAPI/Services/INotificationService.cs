using IssueReportingAPI.DTOs;

namespace IssueReportingAPI.Services
{
    public interface INotificationService
    {
        Task CreateNotificationAsync(int userId, string message, int? issueId = null);
        Task<IEnumerable<NotificationDto>> GetUserNotificationsAsync(int userId);
        Task MarkAsReadAsync(int notificationId);
    }
}
