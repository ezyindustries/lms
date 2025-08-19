# OmniLearn Backend

A robust NestJS backend for the OmniLearn Learning Management System.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Complete user CRUD operations with different roles (Student, Instructor, Admin)
- **Course Management**: Create, update, and manage courses with comprehensive filtering
- **Enrollment System**: Track student enrollments and progress
- **Payment Processing**: Handle course payments with multiple payment methods
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- **Database**: PostgreSQL with TypeORM for robust data management
- **Caching**: Redis integration for performance optimization
- **Security**: Environment variable validation, CORS, and security best practices

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL (v14 or higher)
- Redis (v7 or higher)
- Docker (optional, for running dependencies)

## Installation

1. Clone the repository
```bash
cd omnilearn/backend
```

2. Install dependencies
```bash
npm install
```

3. Copy environment variables
```bash
cp .env.example .env
```

4. Update `.env` with your configuration

## Running the Application

### Using Docker (Recommended)

1. Start PostgreSQL and Redis
```bash
npm run docker:up
```

2. Run database migrations
```bash
npm run migration:run
```

3. Start the application
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

### Manual Setup

1. Install and start PostgreSQL and Redis manually
2. Create a database named `omnilearn_db`
3. Update `.env` with your database credentials
4. Run migrations and start the application as shown above

## API Documentation

Once the application is running, visit:
- Swagger UI: http://localhost:3000/api-docs
- API Base URL: http://localhost:3000/api/v1

## Project Structure

```
src/
├── common/              # Shared utilities, decorators, DTOs
├── config/              # Configuration module and validation
├── database/            # Database configuration and migrations
├── modules/             # Feature modules
│   ├── auth/           # Authentication & authorization
│   ├── users/          # User management
│   ├── courses/        # Course management
│   ├── enrollments/    # Enrollment tracking
│   └── payments/       # Payment processing
├── app.module.ts       # Root application module
└── main.ts             # Application entry point
```

## Available Scripts

- `npm run start:dev` - Start in development mode with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production build
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run lint` - Lint and fix code
- `npm run format` - Format code with Prettier
- `npm run docker:up` - Start Docker containers
- `npm run docker:down` - Stop Docker containers
- `npm run migration:generate -- -n MigrationName` - Generate new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration

## Environment Variables

Key environment variables (see `.env.example` for full list):

- `NODE_ENV` - Environment (development/production/test)
- `PORT` - Application port
- `DB_*` - Database configuration
- `REDIS_*` - Redis configuration
- `JWT_SECRET` - Secret for JWT tokens
- `CORS_ORIGIN` - Allowed CORS origins

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

### Users
- `GET /api/v1/users` - Get all users (Admin)
- `GET /api/v1/users/profile` - Get current user profile
- `PATCH /api/v1/users/profile` - Update current user profile
- `GET /api/v1/users/:id` - Get user by ID
- `PATCH /api/v1/users/:id` - Update user (Admin)
- `DELETE /api/v1/users/:id` - Delete user (Admin)

### Courses
- `GET /api/v1/courses` - Get all courses with filters
- `POST /api/v1/courses` - Create course (Instructor/Admin)
- `GET /api/v1/courses/:id` - Get course by ID
- `PATCH /api/v1/courses/:id` - Update course
- `DELETE /api/v1/courses/:id` - Delete course

### Enrollments
- `POST /api/v1/enrollments` - Enroll in course
- `GET /api/v1/enrollments/my-enrollments` - Get user enrollments
- `PATCH /api/v1/enrollments/:id/progress` - Update progress
- `POST /api/v1/enrollments/:id/cancel` - Cancel enrollment

### Payments
- `POST /api/v1/payments` - Create payment
- `POST /api/v1/payments/:id/process` - Process payment
- `GET /api/v1/payments/my-payments` - Get user payments
- `GET /api/v1/payments/stats` - Get payment statistics

## Security

- JWT tokens for authentication
- Role-based access control (RBAC)
- Input validation using class-validator
- Environment variable validation
- SQL injection protection via TypeORM
- Password hashing with bcrypt
- CORS configuration
- Rate limiting (to be implemented)

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

UNLICENSED (Private)
