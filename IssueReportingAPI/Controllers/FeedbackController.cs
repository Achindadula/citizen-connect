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
    [Authorize]
    public class FeedbackController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public FeedbackController(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpPost]
        public async Task<IActionResult> CreateFeedback([FromBody] CreateFeedbackDto createDto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var feedback = new Feedback
            {
                IssueId = createDto.IssueId,
                UserId = userId,
                Rating = createDto.Rating,
                Comment = createDto.Comment,
                CreatedAt = DateTime.UtcNow
            };

            _context.Feedbacks.Add(feedback);
            await _context.SaveChangesAsync();

            var feedbackDto = _mapper.Map<FeedbackDto>(
                await _context.Feedbacks
                    .Include(f => f.User)
                    .FirstOrDefaultAsync(f => f.Id == feedback.Id)
            );

            return Ok(feedbackDto);
        }

        [HttpGet("issue/{issueId}")]
        public async Task<IActionResult> GetIssueFeedback(int issueId)
        {
            var feedbacks = await _context.Feedbacks
                .Include(f => f.User)
                .Where(f => f.IssueId == issueId)
                .OrderByDescending(f => f.CreatedAt)
                .ToListAsync();

            var feedbackDtos = _mapper.Map<List<FeedbackDto>>(feedbacks);
            return Ok(feedbackDtos);
        }
    }
}
