# School Management System - Backend API

Production-ready REST API for a comprehensive School Management System built with TypeScript, Express, MongoDB, and Mongoose.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (Admin, Student, Teacher)
- **Complete CRUD Operations**: Students, Teachers, Notices, Admissions, Library, Events, Results, Fees, Attendance, etc.
- **Robust Validation**: Zod-based input validation for all endpoints
- **Comprehensive Testing**: Unit and integration tests with Jest & Supertest
- **API Documentation**: OpenAPI/Swagger specification and Postman collection
- **Production Ready**: Docker support, CI/CD pipeline, structured logging, error handling
- **Database Seeding**: Populate database with mock data matching frontend expectations
- **Security**: Helmet, CORS, rate limiting, input sanitization
- **Performance**: Compression, MongoDB indexing, pagination support

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB >= 7.0 (or use Docker Compose)
- Docker & Docker Compose (optional, for containerized deployment)

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Update the environment variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school_management
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
CORS_ORIGIN=http://localhost:5173
```

### 3. Start MongoDB

**Option A: Local MongoDB**
```bash
mongod --dbpath /path/to/data/db
```

**Option B: Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

### 4. Seed Database

```bash
npm run seed
```

To clean and reseed:
```bash
npm run seed:clean
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:5000/api`

## 🐳 Docker Deployment

### Quick Start with Docker Compose

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

This will start:
- MongoDB on port 27017
- Backend API on port 5000

### Seed Database in Docker

```bash
# Access the backend container
docker exec -it school-management-backend sh

# Run seed script
npm run seed
```

## 📚 API Documentation

### Interactive Documentation

- **Swagger UI**: (Coming soon - integrate swagger-ui-express)
- **OpenAPI Spec**: `docs/openapi.yaml`
- **Postman Collection**: `docs/postman_collection.json`

### Quick API Reference

#### Authentication

```bash
# Login
POST /api/auth/login
Body: { "email": "admin@sms.edu.np", "password": "admin123" }

# Register
POST /api/auth/register
Body: { "email": "user@example.com", "password": "password123", "name": "User Name" }
```

#### Students

```bash
# Get all students (with pagination and filters)
GET /api/students?page=1&limit=20&class=10&section=A&search=John
Headers: Authorization: Bearer <token>

# Get student by ID
GET /api/students/:id
Headers: Authorization: Bearer <token>

# Create student (Admin only)
POST /api/students
Headers: Authorization: Bearer <token>
Body: { studentId, name, email, class, section, ... }

# Update student (Admin only)
PUT /api/students/:id
Headers: Authorization: Bearer <token>

# Delete student (Admin only)
DELETE /api/students/:id
Headers: Authorization: Bearer <token>
```

#### Other Endpoints

Similar patterns for:
- `/api/teachers` - Teacher management
- `/api/notices` - Notice board
- `/api/admissions` - Admission applications
- `/api/library` - Library resources
- `/api/events` - School events
- `/api/results` - Exam results
- `/api/fees` - Fee management
- `/api/attendance` - Attendance tracking
- `/api/routine` - Class schedules
- `/api/assignments` - Homework assignments
- `/api/exams` - Exam schedules
- `/api/gallery` - Photo gallery
- `/api/downloads` - Download resources
- `/api/dashboard` - Dashboard statistics

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run integration tests only
npm run test:integration

# Generate coverage report
npm test -- --coverage
```

## 🔧 Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm test             # Run tests with coverage
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run format       # Format code with Prettier
npm run seed         # Seed database with mock data
npm run seed:clean   # Clean and reseed database
npm run docker:build # Build Docker image
npm run docker:up    # Start Docker Compose services
npm run docker:down  # Stop Docker Compose services
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── models/          # Mongoose models
│   ├── repositories/    # Data access layer
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── types/           # TypeScript types
│   ├── utils/           # Utility functions
│   ├── validators/      # Zod validation schemas
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── scripts/
│   └── seed.ts          # Database seeding script
├── tests/
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
├── docs/
│   ├── openapi.yaml     # OpenAPI specification
│   └── postman_collection.json
├── Dockerfile
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

## 🔐 Test Credentials

After seeding the database:

**Admin Account:**
- Email: `admin@sms.edu.np`
- Password: `admin123`

**Student Account:**
- Email: `aarav.sharma@student.sms.edu.np`
- Password: `student123`

## 🔄 Frontend Integration

### Step 1: Update Frontend Environment Variables

Create/update `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 2: Replace Mock Data with API Calls

Example for authentication (frontend):

```typescript
// Before (mock)
import { login } from '@/store/slices/authSlice';
dispatch(login(email, password));

// After (API)
import axios from 'axios';

const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
  email,
  password
});

const { user, accessToken } = response.data.data;
localStorage.setItem('token', accessToken);
```

### Step 3: Add Axios Interceptor for Authentication

```typescript
// frontend/src/utils/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

See `docs/INTEGRATION.md` for detailed integration instructions.

## 🚀 Production Deployment

### Environment Variables

Ensure all production environment variables are set:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://username:password@production-mongo:27017/school_management
JWT_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<strong-random-secret>
CORS_ORIGIN=https://yourdomain.com
```

### Docker Production Build

```bash
docker build -t school-management-backend:latest .
docker push your-registry/school-management-backend:latest
```

### Health Checks

- API Health: `GET /api/health`
- Database Connection: Checked on startup

### Monitoring & Logging

- Logs are written to `logs/app.log` and `logs/error.log`
- Use Winston for structured logging
- Monitor with tools like PM2, New Relic, or DataDog

## 📝 API Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Paginated Response

```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [ /* array of items */ ],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error description",
  "errors": [ /* validation errors if applicable */ ]
}
```

## 🔒 Security Best Practices

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control
- ✅ Input validation with Zod
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ Helmet.js security headers
- ✅ MongoDB injection prevention
- ✅ Environment variable secrets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Email: support@sms.edu.np

## 🙏 Acknowledgments

- Frontend built with Lovable AI
- Backend architecture follows industry best practices
- Inspired by modern school management systems
