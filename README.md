# Citizen Issue Reporting Web Application for Sri Lanka

A full-stack web application for reporting and tracking community issues in Sri Lanka. Citizens can report problems like road damage, waste management, water supply issues, and streetlight malfunctions. Officers and admins can manage and resolve these issues efficiently.

## Tech Stack

### Backend
- **ASP.NET Core 10** Web API
- **Entity Framework Core** (Code First)
- **MySQL** Database
- **JWT Authentication**
- **BCrypt** for password hashing
- **AutoMapper** for object mapping

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **Recharts** for data visualization
- **React Toastify** for notifications
- **i18next** for multilingual support (English, Sinhala, Tamil)

## Features

### For Citizens in srilanka
- Register and login
- Report issues with photos and GPS location
- Track status of reported issues
- View status history timeline
- Give feedback on resolved issues
- Receive notifications on status updates
- View public announcements

### For Officers
- View and filter all reported issues
- Update issue status
- Assign issues to themselves
- Add notes to status updates
- Post public announcements

### For Admins
- Analytics dashboard with charts
- View all issues and statistics
- Manage users
- Full CRUD operations on all entities
- Category-wise and status-wise breakdowns

## Database Schema

1. **Users** - User accounts (Citizen/Officer/Admin)
2. **Issues** - Reported issues with location and photos
3. **StatusHistory** - Track status changes over time
4. **Notifications** - User notifications
5. **Announcements** - Public announcements
6. **Feedback** - Issue feedback and ratings

## Setup Instructions

### Prerequisites
- .NET SDK 10.0 or higher
- Node.js 18+ and npm
- MySQL Server 8+ running locally
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd IssueReportingAPI
   ```

2. **Update database connection string:**
   Edit `appsettings.json` and update the connection string if needed:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=localhost;Port=3306;Database=IssueReportingDB;User=root;Password=;SslMode=Disabled;AllowPublicKeyRetrieval=True;"
   }
   ```

3. **Start the backend:**
   The API now creates `IssueReportingDB` automatically on startup if it does not already exist.

4. **Run the backend:**
   ```bash
   dotnet run
   ```
   
   Backend will start at: `http://localhost:5000`
   Swagger UI available at: `http://localhost:5000/swagger`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd issue-reporting-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Update API URL (if needed):**
   Edit `src/services/api.js` and update the API_URL if your backend runs on a different port:
   ```javascript
   const API_URL = 'http://localhost:5000/api';
   ```

4. **Run the frontend:**
   ```bash
   npm run dev
   ```
   
   Frontend will start at: `http://localhost:5173`

### Environment Configuration

#### Backend (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=IssueReportingDB;User=root;Password=;SslMode=Disabled;AllowPublicKeyRetrieval=True;"
  },
  "Jwt": {
    "Secret": "YourSuperSecretKeyHere12345678901234567890"
  }
}
```

#### Frontend (.env - Optional)
Create a `.env` file in the frontend directory:
```
VITE_API_URL=http://localhost:5000/api
```

## Google Maps Setup (Optional)

To enable Google Maps functionality:

1. Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Add the script to `index.html`:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"></script>
   ```

## Default User Roles

After starting the backend once, you can manually insert test users or register through the UI:

```sql
-- Citizen User
INSERT INTO Users (FullName, Email, PasswordHash, Role, PhoneNumber, CreatedAt)
VALUES ('Test Citizen', 'citizen@test.com', '[BCrypt Hash]', 'Citizen', '0771234567', UTC_TIMESTAMP());

-- Officer User
INSERT INTO Users (FullName, Email, PasswordHash, Role, PhoneNumber, CreatedAt)
VALUES ('Test Officer', 'officer@test.com', '[BCrypt Hash]', 'Officer', '0779876543', UTC_TIMESTAMP());

-- Admin User
INSERT INTO Users (FullName, Email, PasswordHash, Role, PhoneNumber, CreatedAt)
VALUES ('Admin User', 'admin@test.com', '[BCrypt Hash]', 'Admin', '0772345678', UTC_TIMESTAMP());
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Issues
- `GET /api/issues` - Get all issues (with filters)
- `GET /api/issues/{id}` - Get issue details
- `POST /api/issues` - Create new issue (with photo upload)
- `PUT /api/issues/{id}/status` - Update issue status (Officer/Admin)
- `DELETE /api/issues/{id}` - Delete issue (Admin)
- `GET /api/issues/my-issues` - Get current user's issues

### Dashboard
- `GET /api/dashboard/stats` - Get statistics
- `GET /api/dashboard/category-breakdown` - Get category breakdown
- `GET /api/dashboard/recent-issues` - Get recent issues

### Notifications
- `GET /api/notifications/my` - Get user notifications
- `PUT /api/notifications/{id}/read` - Mark notification as read

### Announcements
- `GET /api/announcements` - Get all announcements
- `POST /api/announcements` - Create announcement (Officer/Admin)
- `DELETE /api/announcements/{id}` - Delete announcement (Officer/Admin)

### Feedback
- `POST /api/feedback` - Create feedback
- `GET /api/feedback/issue/{issueId}` - Get issue feedback

## Project Structure

```
├── IssueReportingAPI/          # Backend
│   ├── Controllers/            # API Controllers
│   ├── Models/                 # Database entities
│   ├── DTOs/                   # Data Transfer Objects
│   ├── Services/               # Business logic services
│   ├── Repositories/           # Data access layer
│   ├── Data/                   # DbContext and migrations
│   ├── Middleware/             # Custom middleware
│   ├── Program.cs              # Application entry point
│   └── appsettings.json        # Configuration
│
├── issue-reporting-app/        # Frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   ├── context/            # React context (Auth)
│   │   ├── utils/              # Utilities (i18n)
│   │   ├── App.jsx             # Main app component
│   │   └── main.jsx            # Entry point
│   ├── public/                 # Static assets
│   └── package.json            # Dependencies
```

## Issue Categories

- Road
- Trash
- Water
- Streetlight
- Other

## Issue Status Workflow

```
Pending → In Progress → Resolved
                     → Rejected
```

## Multilingual Support

The application supports three languages:
- English (en)
- Sinhala (si)
- Tamil (ta)

Language can be changed in the UI (implementation ready in i18n config).

## Security Features

- JWT token-based authentication
- Role-based authorization
- Password hashing with BCrypt
- CORS protection
- SQL injection prevention (EF Core)

## Future Enhancements

- [ ] AI Chatbot integration (OpenAI/Gemini API)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] Export reports to PDF/Excel
- [ ] Issue priority levels
- [ ] Bulk operations

## License

MIT License

## Contributors

Built for community improvement in Sri Lanka.

---

For any issues or questions, please create an issue in the repository.
