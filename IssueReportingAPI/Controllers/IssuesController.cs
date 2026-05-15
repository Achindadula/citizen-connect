using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using IssueReportingAPI.Data;
using IssueReportingAPI.DTOs;
using IssueReportingAPI.Models;
using IssueReportingAPI.Services;
using System.Security.Claims;

namespace IssueReportingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class IssuesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly IFileService _fileService;
        private readonly INotificationService _notificationService;

        public IssuesController(
            ApplicationDbContext context, 
            IMapper mapper, 
            IFileService fileService,
            INotificationService notificationService)
        {
            _context = context;
            _mapper = mapper;
            _fileService = fileService;
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<IActionResult> GetIssues(
            [FromQuery] string? status = null,
            [FromQuery] string? category = null,
            [FromQuery] int? userId = null)
        {
            var query = _context.Issues
                .Include(i => i.User)
                .Include(i => i.AssignedOfficer)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(i => i.Status == status);
            }

            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(i => i.Category == category);
            }

            if (userId.HasValue)
            {
                query = query.Where(i => i.UserId == userId.Value);
            }

            var issues = await query.OrderByDescending(i => i.CreatedAt).ToListAsync();
            var issueDtos = _mapper.Map<List<IssueDto>>(issues);

            return Ok(issueDtos);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetIssue(int id)
        {
            var issue = await _context.Issues
                .Include(i => i.User)
                .Include(i => i.AssignedOfficer)
                .Include(i => i.StatusHistories)
                    .ThenInclude(sh => sh.User)
                .Include(i => i.IssueAuthorities)
                    .ThenInclude(ia => ia.AuthorityUser)
                        .ThenInclude(u => u.AuthorityProfile)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (issue == null)
            {
                return NotFound();
            }

            var issueDto = _mapper.Map<IssueDto>(issue);
            return Ok(issueDto);
        }

        [HttpPost]
        public async Task<IActionResult> CreateIssue([FromForm] CreateIssueDto createIssueDto, [FromForm] List<IFormFile>? photos)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var issue = _mapper.Map<Issue>(createIssueDto);
            issue.UserId = userId;
            issue.Status = "Pending";
            issue.CreatedAt = DateTime.UtcNow;
            issue.UpdatedAt = DateTime.UtcNow;

            if (photos != null && photos.Count > 0)
            {
                var urls = new List<string>();
                foreach (var photo in photos)
                    urls.Add(await _fileService.SaveFileAsync(photo, "uploads/issues"));
                issue.PhotoUrls = string.Join(",", urls);
            }

            _context.Issues.Add(issue);
            await _context.SaveChangesAsync();

            // Record initial status history entry
            _context.StatusHistories.Add(new StatusHistory
            {
                IssueId = issue.Id,
                OldStatus = "",
                NewStatus = "Pending",
                ChangedBy = userId,
                ChangedAt = issue.CreatedAt,
                Note = "Issue reported"
            });
            await _context.SaveChangesAsync();

            var issueDto = _mapper.Map<IssueDto>(await _context.Issues
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.Id == issue.Id));

            return CreatedAtAction(nameof(GetIssue), new { id = issue.Id }, issueDto);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Officer,Admin")]
        public async Task<IActionResult> UpdateIssueStatus(int id, [FromBody] UpdateIssueStatusDto updateDto)
        {
            var issue = await _context.Issues.FindAsync(id);
            
            if (issue == null)
            {
                return NotFound();
            }

            var oldStatus = issue.Status;
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Create status history
            var statusHistory = new StatusHistory
            {
                IssueId = id,
                OldStatus = oldStatus,
                NewStatus = updateDto.Status,
                ChangedBy = userId,
                ChangedAt = DateTime.UtcNow,
                Note = updateDto.Note
            };

            _context.StatusHistories.Add(statusHistory);

            // Update issue
            issue.Status = updateDto.Status;
            issue.UpdatedAt = DateTime.UtcNow;

            if (updateDto.AssignedOfficerId.HasValue)
            {
                issue.AssignedOfficerId = updateDto.AssignedOfficerId.Value;
            }

            await _context.SaveChangesAsync();

            // Send notification to issue reporter
            await _notificationService.CreateNotificationAsync(
                issue.UserId,
                $"Your issue '{issue.Title}' status has been updated to {updateDto.Status}",
                issue.Id
            );

            return Ok(new { message = "Issue status updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteIssue(int id)
        {
            var issue = await _context.Issues.FindAsync(id);
            
            if (issue == null)
            {
                return NotFound();
            }

            if (!string.IsNullOrEmpty(issue.PhotoUrls))
            {
                foreach (var url in issue.PhotoUrls.Split(',', StringSplitOptions.RemoveEmptyEntries))
                    await _fileService.DeleteFileAsync(url);
            }

            _context.Issues.Remove(issue);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Issue deleted successfully" });
        }

        [HttpGet("my-issues")]
        public async Task<IActionResult> GetMyIssues()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var issues = await _context.Issues
                .Include(i => i.User)
                .Include(i => i.AssignedOfficer)
                .Where(i => i.UserId == userId)
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();

            var issueDtos = _mapper.Map<List<IssueDto>>(issues);
            return Ok(issueDtos);
        }
    }
}
