using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IssueReportingAPI.Data;
using IssueReportingAPI.DTOs;
using IssueReportingAPI.Models;
using IssueReportingAPI.Services;

namespace IssueReportingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AuthoritiesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public AuthoritiesController(ApplicationDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var authorities = await _context.Users
                .Include(u => u.AuthorityProfile)
                .Where(u => u.Role == "Authority")
                .OrderBy(u => u.FullName)
                .ToListAsync();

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

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAuthorityDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return BadRequest(new { message = "Email already exists" });

            const string defaultPassword = "Authority@123";

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(defaultPassword),
                Role = "Authority",
                PhoneNumber = dto.PhoneNumber,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var profile = new AuthorityProfile
            {
                UserId = user.Id,
                AuthorityType = dto.AuthorityType,
                District = dto.District,
                Category = dto.Category
            };

            _context.AuthorityProfiles.Add(profile);
            await _context.SaveChangesAsync();

            // Send welcome email with credentials (fire-and-forget, don't block response)
            _ = _emailService.SendAuthorityWelcomeAsync(user.Email, user.FullName, defaultPassword);

            return Ok(new AuthorityDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                CreatedAt = user.CreatedAt,
                AuthorityType = profile.AuthorityType,
                District = profile.District,
                Category = profile.Category
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users
                .Include(u => u.AuthorityProfile)
                .FirstOrDefaultAsync(u => u.Id == id && u.Role == "Authority");

            if (user == null)
                return NotFound(new { message = "Authority not found" });

            var assignments = await _context.IssueAuthorities.Where(ia => ia.AuthorityUserId == id).ToListAsync();
            _context.IssueAuthorities.RemoveRange(assignments);

            if (user.AuthorityProfile != null)
                _context.AuthorityProfiles.Remove(user.AuthorityProfile);

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Authority deleted successfully" });
        }
    }
}
