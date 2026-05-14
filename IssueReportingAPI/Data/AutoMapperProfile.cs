using AutoMapper;
using IssueReportingAPI.Models;
using IssueReportingAPI.DTOs;

namespace IssueReportingAPI.Data
{
    public class AutoMapperProfile : Profile
    {
        public AutoMapperProfile()
        {
            // User mappings
            CreateMap<User, AuthResponseDto>();

            // Issue mappings
            CreateMap<Issue, IssueDto>()
                .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.User.FullName))
                .ForMember(dest => dest.AssignedOfficerName, opt => opt.MapFrom(src => src.AssignedOfficer != null ? src.AssignedOfficer.FullName : null))
                .ForMember(dest => dest.PhotoUrls, opt => opt.MapFrom(src =>
                    string.IsNullOrEmpty(src.PhotoUrls)
                        ? new List<string>()
                        : src.PhotoUrls.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()))
                .ForMember(dest => dest.Authorities, opt => opt.MapFrom(src => src.IssueAuthorities));

            CreateMap<IssueAuthority, IssueAuthorityDto>()
                .ForMember(dest => dest.AuthorityName, opt => opt.MapFrom(src => src.AuthorityUser.FullName))
                .ForMember(dest => dest.AuthorityEmail, opt => opt.MapFrom(src => src.AuthorityUser.Email))
                .ForMember(dest => dest.AuthorityType, opt => opt.MapFrom(src => src.AuthorityUser.AuthorityProfile != null ? src.AuthorityUser.AuthorityProfile.AuthorityType : ""))
                .ForMember(dest => dest.AuthorityDistrict, opt => opt.MapFrom(src => src.AuthorityUser.AuthorityProfile != null ? src.AuthorityUser.AuthorityProfile.District : ""))
                .ForMember(dest => dest.IssueTitle, opt => opt.MapFrom(src => src.Issue.Title))
                .ForMember(dest => dest.IssueCategory, opt => opt.MapFrom(src => src.Issue.Category))
                .ForMember(dest => dest.IssueStatus, opt => opt.MapFrom(src => src.Issue.Status))
                .ForMember(dest => dest.IssueAddress, opt => opt.MapFrom(src => src.Issue.Address));

            CreateMap<CreateIssueDto, Issue>();

            // StatusHistory mappings
            CreateMap<StatusHistory, StatusHistoryDto>()
                .ForMember(dest => dest.ChangedByName, opt => opt.MapFrom(src => src.User.FullName));

            // Notification mappings
            CreateMap<Notification, NotificationDto>();

            // Announcement mappings
            CreateMap<Announcement, AnnouncementDto>()
                .ForMember(dest => dest.PostedByName, opt => opt.MapFrom(src => src.User.FullName));

            CreateMap<CreateAnnouncementDto, Announcement>();

            // Feedback mappings
            CreateMap<Feedback, FeedbackDto>()
                .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.User.FullName));

            CreateMap<CreateFeedbackDto, Feedback>();
        }
    }
}
