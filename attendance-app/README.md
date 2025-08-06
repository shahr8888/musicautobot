# Office Attendance Management System

A modern, full-stack attendance management application built with FastAPI (backend) and React (frontend) with Material-UI components.

## Features

### 🔐 Authentication & Authorization
- Secure JWT-based authentication
- Role-based access control (Admin/Employee)
- Password hashing with bcrypt

### 👥 Employee Management
- Employee registration and management
- Department and role assignment
- Employee profile management (Admin only)

### ⏰ Attendance Tracking
- Real-time check-in/check-out functionality
- Automatic work hours calculation
- Daily attendance status tracking
- Attendance history viewing

### 📊 Reports & Analytics
- Personal attendance reports with charts
- Weekly work hours visualization
- Attendance statistics and summaries
- Admin dashboard for all employees

### 🎨 Modern UI/UX
- Responsive Material-UI design
- Real-time dashboard updates
- Intuitive navigation and user experience
- Charts and data visualization

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **SQLite** - Lightweight database
- **JWT** - JSON Web Tokens for authentication
- **Pydantic** - Data validation using Python type annotations
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - JavaScript library for building user interfaces
- **Material-UI (MUI)** - React UI framework
- **React Router** - Declarative routing for React
- **Axios** - Promise-based HTTP client
- **Recharts** - Composable charting library

## Project Structure

```
attendance-app/
├── backend/                    # FastAPI backend
│   ├── main.py                # Main application entry point
│   ├── database.py            # Database configuration
│   ├── models.py              # SQLAlchemy models
│   ├── schemas.py             # Pydantic schemas
│   ├── auth.py                # Authentication utilities
│   ├── seed_data.py           # Database seeding script
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile             # Backend Docker configuration
│   └── .env.example           # Environment variables template
├── frontend/                   # React frontend
│   ├── public/                # Static files
│   ├── src/                   # Source code
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API services
│   │   └── utils/             # Utility functions
│   ├── package.json           # Node.js dependencies
│   └── Dockerfile             # Frontend Docker configuration
├── docker-compose.yml         # Multi-container deployment
└── README.md                  # Project documentation
```

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- Git

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd attendance-app
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Option 2: Manual Setup

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Seed the database**
   ```bash
   python seed_data.py
   ```

5. **Start the backend server**
   ```bash
   uvicorn main:app --reload
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

## Default Login Credentials

The seed script creates the following users for testing:

### Admin Account
- **Email:** admin@company.com
- **Password:** admin123
- **Role:** Administrator (can manage employees)

### Employee Accounts
- **Email:** john.doe@company.com / **Password:** password123
- **Email:** jane.smith@company.com / **Password:** password123
- **Email:** bob.johnson@company.com / **Password:** password123

## API Endpoints

### Authentication
- `POST /token` - Login and get access token
- `GET /employees/me` - Get current user profile

### Employee Management
- `POST /employees` - Create new employee (Admin only)
- `GET /employees` - Get all employees (Admin only)

### Attendance
- `POST /attendance/checkin` - Check in for the day
- `POST /attendance/checkout` - Check out for the day
- `GET /attendance/my-records` - Get personal attendance records
- `GET /attendance/all-records` - Get all attendance records (Admin only)
- `GET /attendance/today` - Get today's attendance record

## Features Overview

### For Employees
1. **Dashboard**
   - Real-time clock
   - Personal information display
   - Today's attendance status
   - Quick check-in/check-out buttons

2. **Attendance Page**
   - Personal attendance history
   - Status indicators (Present, Absent, In Progress)
   - Hours worked tracking

3. **Reports Page**
   - Personal attendance statistics
   - Weekly hours worked chart
   - Attendance rate calculation
   - Work hours summaries

### For Administrators
All employee features plus:

1. **Employee Management**
   - Add new employees
   - View employee details
   - Manage employee roles and departments
   - Employee status management

2. **System Reports**
   - Company-wide attendance data
   - All employee attendance records
   - Administrative dashboard

## Configuration

### Environment Variables (Backend)
Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key-here-change-in-production
DATABASE_URL=sqlite:///./attendance.db
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALGORITHM=HS256
```

### Security Considerations
- Change the default SECRET_KEY in production
- Use strong passwords for user accounts
- Consider using PostgreSQL for production deployments
- Implement HTTPS in production environments
- Add rate limiting for API endpoints

## Development

### Backend Development
- API documentation available at `/docs` (Swagger UI)
- Database migrations handled automatically by SQLAlchemy
- Add new endpoints in `main.py`
- Extend models in `models.py`
- Update schemas in `schemas.py`

### Frontend Development
- Components follow Material-UI design principles
- State management using React hooks
- API calls centralized in `services/api.js`
- Add new pages in `src/pages/`
- Reusable components in `src/components/`

### Adding New Features
1. Backend: Define new models, schemas, and endpoints
2. Frontend: Create UI components and integrate with API
3. Update documentation and tests

## Deployment

### Production Deployment
1. **Environment Setup**
   - Set secure environment variables
   - Use a production database (PostgreSQL recommended)
   - Configure reverse proxy (Nginx)
   - Set up SSL certificates

2. **Docker Production**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Manual Production**
   - Build frontend: `npm run build`
   - Serve with production ASGI server
   - Configure database connections
   - Set up monitoring and logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please create an issue in the repository or contact the development team.

---

**Built with ❤️ for modern offices**