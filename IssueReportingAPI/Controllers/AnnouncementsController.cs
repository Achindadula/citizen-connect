using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using IssueReportingAPI.Data;
using IssueReportingAPI.DTOs;
using IssueReportingAPI.Models;
using System.Security.Claims;

namespace IssueReportingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnnouncementsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public AnnouncementsController(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAnnouncements()
        {
            var announcements = await _context.Announcements
                .Include(a => a.User)
                .Where(a => a.IsActive)
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();

            var announcementDtos = _mapper.Map<List<AnnouncementDto>>(announcements);
            return Ok(announcementDtos);
        }

        [HttpPost]
        [Authorize(Roles = "Officer,Admin")]
        public async Task<IActionResult> CreateAnnouncement([FromBody] CreateAnnouncementDto createDto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var announcement = new Announcement
            {
                Title = createDto.Title,
                Content = createDto.Content,
                PostedBy = userId,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Announcements.Add(announcement);
            await _context.SaveChangesAsync();

            var announcementDto = _mapper.Map<AnnouncementDto>(
                await _context.Announcements
                    .Include(a => a.User)
                    .FirstOrDefaultAsync(a => a.Id == announcement.Id)
            );

            return CreatedAtAction(nameof(GetAnnouncements), new { id = announcement.Id }, announcementDto);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Officer,Admin")]
        public async Task<IActionResult> DeleteAnnouncement(int id)
        {
            var announcement = await _context.Announcements.FindAsync(id);
            
            if (announcement == null)
            {
                return NotFound();
            }

            announcement.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Announcement deleted successfully" });
        }
    }
}
