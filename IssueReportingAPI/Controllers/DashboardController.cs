using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IssueReportingAPI.Data;
using IssueReportingAPI.DTOs;

namespace IssueReportingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = new DashboardStatsDto
            {
                TotalIssues = await _context.Issues.CountAsync(),
                PendingIssues = await _context.Issues.CountAsync(i => i.Status == "Pending"),
                InProgressIssues = await _context.Issues.CountAsync(i => i.Status == "InProgress"),
                ResolvedIssues = await _context.Issues.CountAsync(i => i.Status == "Resolved"),
                RejectedIssues = await _context.Issues.CountAsync(i => i.Status == "Rejected")
            };

            return Ok(stats);
        }

        [HttpGet("category-breakdown")]
        public async Task<IActionResult> GetCategoryBreakdown()
        {
            var breakdown = await _context.Issues
                .GroupBy(i => i.Category)
                .Select(g => new CategoryBreakdownDto
                {
                    Category = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();

            return Ok(breakdown);
        }

        [HttpGet("recent-issues")]
        public async Task<IActionResult> GetRecentIssues([FromQuery] int count = 10)
        {
            var issues = await _context.Issues
                .Include(i => i.User)
                .Include(i => i.AssignedOfficer)
                .OrderByDescending(i => i.CreatedAt)
                .Take(count)
                .Select(i => new IssueDto
                {
                    Id = i.Id,
                    Title = i.Title,
                    Description = i.Description,
                    Category = i.Category,
                    Status = i.Status,
                    PhotoUrls = string.IsNullOrEmpty(i.PhotoUrls) ? new List<string>() : i.PhotoUrls.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                    Latitude = i.Latitude,
                    Longitude = i.Longitude,
                    Address = i.Address,
                    UserId = i.UserId,
                    UserName = i.User.FullName,
                    AssignedOfficerId = i.AssignedOfficerId,
                    AssignedOfficerName = i.AssignedOfficer != null ? i.AssignedOfficer.FullName : null,
                    CreatedAt = i.CreatedAt,
                    UpdatedAt = i.UpdatedAt
                })
                .ToListAsync();

            return Ok(issues);
        }
    }
}
