using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IssueReportingAPI.Data;
using IssueReportingAPI.DTOs;

namespace IssueReportingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("resolution-time")]
        public async Task<IActionResult> GetResolutionTimeReport(
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null,
            [FromQuery] string? category = null)
        {
            var query = _context.Issues
                .Where(i => i.Status == "Resolved");

            if (fromDate.HasValue) query = query.Where(i => i.CreatedAt >= fromDate.Value);
            if (toDate.HasValue) query = query.Where(i => i.CreatedAt < toDate.Value.AddDays(1));
            if (!string.IsNullOrEmpty(category)) query = query.Where(i => i.Category == category);

            // Use latest StatusHistory entry to "Resolved" if available; fallback to UpdatedAt
            var resolved = await query
                .Select(i => new
                {
                    i.Id,
                    i.Category,
                    i.CreatedAt,
                    ResolvedAt = _context.StatusHistories
                        .Where(s => s.IssueId == i.Id && s.NewStatus == "Resolved")
                        .OrderByDescending(s => s.ChangedAt)
                        .Select(s => (DateTime?)s.ChangedAt)
                        .FirstOrDefault() ?? i.UpdatedAt
                })
                .ToListAsync();

            if (resolved.Count == 0)
            {
                return Ok(new ResolutionTimeReportDto());
            }

            var durations = resolved
                .Select(r => (r.ResolvedAt - r.CreatedAt).TotalHours)
                .Where(h => h >= 0)
                .OrderBy(h => h)
                .ToList();

            double median;
            if (durations.Count == 0)
            {
                median = 0;
            }
            else if (durations.Count % 2 == 1)
            {
                median = durations[durations.Count / 2];
            }
            else
            {
                median = (durations[(durations.Count / 2) - 1] + durations[durations.Count / 2]) / 2.0;
            }

            var byCategory = resolved
                .GroupBy(r => r.Category)
                .Select(g =>
                {
                    var hrs = g.Select(r => (r.ResolvedAt - r.CreatedAt).TotalHours)
                               .Where(h => h >= 0)
                               .ToList();
                    return new CategoryResolutionDto
                    {
                        Category = g.Key,
                        ResolvedCount = g.Count(),
                        AverageHours = hrs.Count > 0 ? Math.Round(hrs.Average(), 2) : 0
                    };
                })
                .OrderByDescending(c => c.ResolvedCount)
                .ToList();

            var dto = new ResolutionTimeReportDto
            {
                ResolvedCount = durations.Count,
                AverageHours = durations.Count > 0 ? Math.Round(durations.Average(), 2) : 0,
                MedianHours = Math.Round(median, 2),
                FastestHours = durations.Count > 0 ? Math.Round(durations.First(), 2) : 0,
                SlowestHours = durations.Count > 0 ? Math.Round(durations.Last(), 2) : 0,
                ByCategory = byCategory
            };

            return Ok(dto);
        }

        [HttpGet("authority-performance")]
        public async Task<IActionResult> GetAuthorityPerformance(
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null)
        {
            var authorities = await _context.Users
                .Where(u => u.Role == "Authority")
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    Profile = u.AuthorityProfile
                })
                .ToListAsync();

            var result = new List<AuthorityPerformanceDto>();

            foreach (var auth in authorities)
            {
                var assignmentsQuery = _context.IssueAuthorities
                    .Where(ia => ia.AuthorityUserId == auth.Id);

                if (fromDate.HasValue) assignmentsQuery = assignmentsQuery.Where(ia => ia.AssignedAt >= fromDate.Value);
                if (toDate.HasValue) assignmentsQuery = assignmentsQuery.Where(ia => ia.AssignedAt < toDate.Value.AddDays(1));

                var assignments = await assignmentsQuery
                    .Select(ia => new
                    {
                        ia.Id,
                        ia.Status,
                        ia.AssignedAt,
                        ia.UpdatedAt,
                        ia.IssueId
                    })
                    .ToListAsync();

                var resolvedTimes = assignments
                    .Where(a => a.Status == "Resolved")
                    .Select(a => (a.UpdatedAt - a.AssignedAt).TotalHours)
                    .Where(h => h >= 0)
                    .ToList();

                // Attribute ratings only to issues this authority actually resolved,
                // so feedback isn't double-counted across multiple assignees.
                var resolvedIssueIds = assignments
                    .Where(a => a.Status == "Resolved")
                    .Select(a => a.IssueId)
                    .ToList();

                var ratings = await _context.Feedbacks
                    .Where(f => resolvedIssueIds.Contains(f.IssueId))
                    .Select(f => f.Rating)
                    .ToListAsync();

                result.Add(new AuthorityPerformanceDto
                {
                    AuthorityId = auth.Id,
                    AuthorityName = auth.FullName,
                    Email = auth.Email,
                    AuthorityType = auth.Profile?.AuthorityType ?? string.Empty,
                    District = auth.Profile?.District ?? string.Empty,
                    Category = auth.Profile?.Category ?? string.Empty,
                    AssignedCount = assignments.Count,
                    ResolvedCount = assignments.Count(a => a.Status == "Resolved"),
                    InProgressCount = assignments.Count(a => a.Status == "InProgress"),
                    PendingCount = assignments.Count(a => a.Status == "Assigned"),
                    AverageResolutionHours = resolvedTimes.Count > 0 ? Math.Round(resolvedTimes.Average(), 2) : 0,
                    AverageRating = ratings.Count > 0 ? Math.Round(ratings.Average(), 2) : 0,
                    RatingCount = ratings.Count
                });
            }

            return Ok(result.OrderByDescending(a => a.ResolvedCount).ToList());
        }

        [HttpGet("citizen-engagement")]
        public async Task<IActionResult> GetCitizenEngagement(
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null)
        {
            var issuesQuery = _context.Issues.AsQueryable();
            if (fromDate.HasValue) issuesQuery = issuesQuery.Where(i => i.CreatedAt >= fromDate.Value);
            if (toDate.HasValue) issuesQuery = issuesQuery.Where(i => i.CreatedAt < toDate.Value.AddDays(1));

            var issues = await issuesQuery
                .Where(i => i.User.Role == "Citizen")
                .Select(i => new
                {
                    i.Category,
                    i.Status,
                    i.UserId,
                    i.User.FullName,
                    i.User.Email
                })
                .ToListAsync();

            var categoryBreakdown = issues
                .GroupBy(i => i.Category)
                .Select(g =>
                {
                    var resolved = g.Count(x => x.Status == "Resolved");
                    return new CategoryEngagementDto
                    {
                        Category = g.Key,
                        TotalIssues = g.Count(),
                        UniqueReporters = g.Select(x => x.UserId).Distinct().Count(),
                        ResolvedCount = resolved,
                        ResolutionRate = g.Count() > 0 ? Math.Round((double)resolved / g.Count() * 100, 1) : 0
                    };
                })
                .OrderByDescending(c => c.TotalIssues)
                .ToList();

            var topReporters = issues
                .GroupBy(i => new { i.UserId, i.FullName, i.Email })
                .Select(g => new TopReporterDto
                {
                    UserId = g.Key.UserId,
                    FullName = g.Key.FullName,
                    Email = g.Key.Email,
                    IssueCount = g.Count(),
                    ResolvedCount = g.Count(x => x.Status == "Resolved")
                })
                .OrderByDescending(r => r.IssueCount)
                .Take(10)
                .ToList();

            var totalCitizens = await _context.Users.CountAsync(u => u.Role == "Citizen");
            var reportingCitizens = issues.Select(i => i.UserId).Distinct().Count();

            return Ok(new CitizenEngagementReportDto
            {
                CategoryBreakdown = categoryBreakdown,
                TopReporters = topReporters,
                TotalCitizens = totalCitizens,
                ReportingCitizens = reportingCitizens
            });
        }

        [HttpGet("sla-breach")]
        public async Task<IActionResult> GetSlaBreach(
            [FromQuery] int thresholdDays = 7)
        {
            // Note: this report intentionally ignores fromDate/toDate — it answers
            // "what is overdue right now?" regardless of when the issue was reported.
            if (thresholdDays < 0) thresholdDays = 0;

            var openQuery = _context.Issues
                .Where(i => i.Status != "Resolved" && i.Status != "Rejected");

            var openIssues = await openQuery
                .Select(i => new
                {
                    i.Id,
                    i.Title,
                    i.Category,
                    i.Status,
                    i.CreatedAt,
                    ReporterName = i.User.FullName,
                    Authority = i.IssueAuthorities
                        .OrderByDescending(ia => ia.AssignedAt)
                        .Select(ia => new
                        {
                            Name = ia.AuthorityUser.FullName,
                            District = ia.AuthorityUser.AuthorityProfile != null
                                ? ia.AuthorityUser.AuthorityProfile.District
                                : null
                        })
                        .FirstOrDefault()
                })
                .ToListAsync();

            var now = DateTime.UtcNow;

            var items = openIssues
                .Select(i =>
                {
                    var age = now - i.CreatedAt;
                    var overdue = age.TotalDays - thresholdDays;
                    return new
                    {
                        Item = new SlaBreachItemDto
                        {
                            IssueId = i.Id,
                            Title = i.Title,
                            Category = i.Category,
                            Status = i.Status,
                            CreatedAt = i.CreatedAt,
                            DaysOpen = (int)Math.Floor(age.TotalDays),
                            DaysOverdue = overdue > 0 ? (int)Math.Floor(overdue) : 0,
                            ReporterName = i.ReporterName,
                            AuthorityName = i.Authority?.Name,
                            District = i.Authority?.District
                        },
                        Overdue = overdue
                    };
                })
                .Where(x => x.Overdue > 0)
                .OrderByDescending(x => x.Overdue)
                .Select(x => x.Item)
                .ToList();

            var dto = new SlaBreachReportDto
            {
                ThresholdDays = thresholdDays,
                TotalOpen = openIssues.Count,
                BreachingCount = items.Count,
                BreachRate = openIssues.Count > 0
                    ? Math.Round((double)items.Count / openIssues.Count * 100, 1)
                    : 0,
                Items = items
            };

            return Ok(dto);
        }

        [HttpGet("issue-locations")]
        public async Task<IActionResult> GetIssueLocations(
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null,
            [FromQuery] string? category = null,
            [FromQuery] string? status = null)
        {
            var query = _context.Issues
                .Where(i => i.Latitude != 0 || i.Longitude != 0);

            if (fromDate.HasValue) query = query.Where(i => i.CreatedAt >= fromDate.Value);
            if (toDate.HasValue) query = query.Where(i => i.CreatedAt < toDate.Value.AddDays(1));
            if (!string.IsNullOrEmpty(category)) query = query.Where(i => i.Category == category);
            if (!string.IsNullOrEmpty(status)) query = query.Where(i => i.Status == status);

            var locations = await query
                .Select(i => new IssueLocationDto
                {
                    IssueId = i.Id,
                    Title = i.Title,
                    Category = i.Category,
                    Status = i.Status,
                    Latitude = i.Latitude,
                    Longitude = i.Longitude,
                    Address = i.Address,
                    CreatedAt = i.CreatedAt
                })
                .ToListAsync();

            return Ok(locations);
        }
    }
}
