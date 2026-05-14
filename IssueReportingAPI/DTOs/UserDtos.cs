namespace IssueReportingAPI.DTOs
{
    public class UserDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Role { get; set; }
        public string? PhoneNumber { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateUserRoleDto
    {
        public string Role { get; set; } // Citizen, Officer, Admin
    }

    public class CreateUserByAdminDto
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; } // Citizen, Officer, Admin
        public string? PhoneNumber { get; set; }
    }

    public class UserStatsDto
    {
        public int TotalUsers { get; set; }
        public int CitizenCount { get; set; }
        public int OfficerCount { get; set; }
        public int AdminCount { get; set; }
        public int AuthorityCount { get; set; }
    }

    public class AuthorityDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateTime CreatedAt { get; set; }
        public string AuthorityType { get; set; } = string.Empty;
        public string District { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string DisplayName => $"{AuthorityType} - {District}";
    }

    public class CreateAuthorityDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string AuthorityType { get; set; } = string.Empty;
        public string District { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
    }

    public class UpdateProfileDto
    {
        public string FullName { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string? CurrentPassword { get; set; }
        public string? NewPassword { get; set; }
    }
}
