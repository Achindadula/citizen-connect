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
    public class IssueAuthorityController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly INotificationService _notificationService;
        private readonly IEmailService _emailService;
        private readonly IConfiguration _config;

        public IssueAuthorityController(
            ApplicationDbContext context,
            IMapper mapper,
            INotificationService notificationService,
            IEmailService emailService,
            IConfiguration config)
        {
            _context = context;
            _mapper = mapper;
            _notificationService = notificationService;
            _emailService = emailService;
            _config = config;
        }

        // GET /api/issueauthority/authorities - list all authority users (Admin only)
        [HttpGet("authorities")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAuthorities([FromQuery] string? category = null)
        {
            var query = _context.Users
                .Include(u => u.AuthorityProfile)
                .Where(u => u.Role == "Authority");

            // Filter by category - include "All" category authorities always
            if (!string.IsNullOrEmpty(category))
                query = query.Where(u => u.AuthorityProfile != null &&
                    (u.AuthorityProfile.Category == category || u.AuthorityProfile.Category == "All"));

            var authorities = await query.OrderBy(u => u.FullName).ToListAsync();

            var result = authorities.Select(u => new AuthorityDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                PhoneNumber = u.PhoneNumber,
                CreatedAt = u.CreatedAt,
                AuthorityType = u.AuthorityProfile?.AuthorityType ?? "",
                District = u.AuthorityProfile?.District ?? "",
                Category = u.AuthorityProfile?.Category ?? ""
            }).ToList();

            return Ok(result);
        }

        // POST /api/issueauthority/issues/{issueId}/assign - assign authority to issue (Admin only)
        [HttpPost("issues/{issueId}/assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AssignAuthority(int issueId, [FromBody] AssignAuthorityDto dto)
        {
            var issue = await _context.Issues.FindAsync(issueId);
            if (issue == null)
                return NotFound(new { message = "Issue not found" });

            var authorityUser = await _context.Users.FindAsync(dto.AuthorityUserId);
            if (authorityUser == null || authorityUser.Role != "Authority")
                return BadRequest(new { message = "Invalid authority user" });

            // Check if already assigned
            var existing = await _context.IssueAuthorities
                .AnyAsync(ia => ia.IssueId == issueId && ia.AuthorityUserId == dto.AuthorityUserId);
            if (existing)
                return BadRequest(new { message = "This authority is already assigned to this issue" });

            var assignment = new IssueAuthority
            {
                IssueId = issueId,
                AuthorityUserId = dto.AuthorityUserId,
                Note = dto.Note,
                Status = "Assigned",
                AssignedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.IssueAuthorities.Add(assignment);

            // Update issue status to Assigned if it was Pending and record history
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            if (issue.Status == "Pending")
            {
                _context.StatusHistories.Add(new StatusHistory
                {
                    IssueId = issueId,
                    OldStatus = "Pending",
                    NewStatus = "Assigned",
                    ChangedBy = adminId,
                    ChangedAt = DateTime.UtcNow,
                    Note = $"Authority assigned: {authorityUser.FullName}"
                });
                issue.Status = "Assigned";
                issue.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            // In-app notification to the authority
            await _notificationService.CreateNotificationAsync(
                dto.AuthorityUserId,
                $"You have been assigned to issue: \"{issue.Title}\"",
                issueId);

            // Email the authority
            _ = _emailService.SendIssueAssignedToAuthorityAsync(
                authorityUser.Email,
                authorityUser.FullName,
                issue.Title,
                issue.Category,
                issue.Address ?? "",
                issueId);

            // Email the admin (configured in appsettings)
            var adminEmail = _config["AdminEmail:Email"];
            var adminName = _config["AdminEmail:Name"] ?? "Admin";
            if (!string.IsNullOrEmpty(adminEmail))
            {
                _ = _emailService.SendIssueAssignedToAdminAsync(
                    adminEmail,
                    adminName,
                    issue.Title,
                    authorityUser.FullName,
                    issueId);
            }

            var result = await _context.IssueAuthorities
                .Include(ia => ia.AuthorityUser).ThenInclude(u => u.AuthorityProfile)
                .Include(ia => ia.Issue)
                .FirstOrDefaultAsync(ia => ia.Id == assignment.Id);

            return Ok(_mapper.Map<IssueAuthorityDto>(result));
        }

        // DELETE /api/issueauthority/{id} - remove assignment (Admin only)
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RemoveAssignment(int id)
        {
            var assignment = await _context.IssueAuthorities.FindAsync(id);
            if (assignment == null)
                return NotFound(new { message = "Assignment not found" });

            _context.IssueAuthorities.Remove(assignment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Assignment removed successfully" });
        }

        // PUT /api/issueauthority/{id}/status - authority updates their assignment status
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Authority,Admin")]
        public async Task<IActionResult> UpdateAssignmentStatus(int id, [FromBody] UpdateAuthorityStatusDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            var assignment = await _context.IssueAuthorities
                .Include(ia => ia.Issue)
                .Include(ia => ia.AuthorityUser)
                .FirstOrDefaultAsync(ia => ia.Id == id);

            if (assignment == null)
                return NotFound(new { message = "Assignment not found" });

            // Authority can only update their own assignments
            if (userRole == "Authority" && assignment.AuthorityUserId != userId)
                return Forbid();

            if (!new[] { "Assigned", "InProgress", "Resolved" }.Contains(dto.Status))
                return BadRequest(new { message = "Invalid status" });

            var oldAssignmentStatus = assignment.Status;
            assignment.Status = dto.Status;
            if (!string.IsNullOrEmpty(dto.Note))
                assignment.Note = dto.Note;
            assignment.UpdatedAt = DateTime.UtcNow;

            // Map authority status to issue status
            var oldIssueStatus = assignment.Issue.Status;
            var newIssueStatus = dto.Status switch
            {
                "InProgress" => "InProgress",
                "Resolved" => "Resolved",
                _ => oldIssueStatus
            };

            if (newIssueStatus != oldIssueStatus)
            {
                assignment.Issue.Status = newIssueStatus;
                assignment.Issue.UpdatedAt = DateTime.UtcNow;
            }

            // Record in status history
            var authorityName = assignment.AuthorityUser.FullName;
            var noteText = $"Authority ({authorityName}): {oldAssignmentStatus} → {dto.Status}";
            if (!string.IsNullOrEmpty(dto.Note))
                noteText += $" — {dto.Note}";

            _context.StatusHistories.Add(new StatusHistory
            {
                IssueId = assignment.IssueId,
                OldStatus = oldIssueStatus,
                NewStatus = newIssueStatus,
                ChangedBy = userId,
                ChangedAt = DateTime.UtcNow,
                Note = noteText
            });

            await _context.SaveChangesAsync();

            // Notify the issue reporter
            await _notificationService.CreateNotificationAsync(
                assignment.Issue.UserId,
                $"Authority update on your issue \"{assignment.Issue.Title}\": {dto.Status}",
                assignment.IssueId);

            return Ok(new { message = "Status updated successfully" });
        }

        // GET /api/issueauthority/my-assignments - authority sees their assigned issues
        [HttpGet("my-assignments")]
        [Authorize(Roles = "Authority")]
        public async Task<IActionResult> GetMyAssignments([FromQuery] string? status = null)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var query = _context.IssueAuthorities
                .Include(ia => ia.Issue).ThenInclude(i => i.User)
                .Include(ia => ia.AuthorityUser).ThenInclude(u => u.AuthorityProfile)
                .Where(ia => ia.AuthorityUserId == userId);

            if (!string.IsNullOrEmpty(status))
                query = query.Where(ia => ia.Status == status);

            var assignments = await query.OrderByDescending(ia => ia.AssignedAt).ToListAsync();
            return Ok(_mapper.Map<List<IssueAuthorityDto>>(assignments));
        }
    }
}
