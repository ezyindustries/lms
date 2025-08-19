# OmniLearn - Learning Management System

Platform pembelajaran terpadu yang menggabungkan LMS, marketplace kursus, komunitas diskusi, micro-learning, AI Q&A, dan jaringan iklan.

## Tech Stack

### Frontend
- React 18 + Next.js 15 (TypeScript)
- Tailwind CSS
- TanStack Query
- Zustand
- React Hook Form + Zod

### Backend
- Node.js + NestJS (TypeScript)
- PostgreSQL + TypeORM
- Redis
- JWT Authentication
- Swagger API Documentation

### Infrastructure
- Docker & Docker Compose
- Kubernetes (Production)
- AWS (S3, CloudFront)
- GitHub Actions (CI/CD)

## Getting Started

### Prerequisites
- Node.js v18+
- Docker & Docker Compose
- Git

### Installation

1. Clone repository
```bash
git clone <repository-url>
cd lms/omnilearn
```

2. Start infrastructure services
```bash
docker-compose up -d
```

3. Setup Backend
```bash
cd backend
npm install
npm run start:dev
```

4. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

### Access Points
- Frontend: http://localhost:3000
- Backend API: http://localhost:3000/api/v1
- Swagger Docs: http://localhost:3000/api-docs
- pgAdmin: http://localhost:5050

### Default Credentials
- Admin: admin@omnilearn.com / Admin@123
- Instructor: instructor@omnilearn.com / Instructor@123
- Student: student@omnilearn.com / Student@123

## Project Structure

```
omnilearn/
├── frontend/          # Next.js frontend application
├── backend/           # NestJS backend API
├── docker/            # Docker configurations
├── docs/              # Documentation
└── docker-compose.yml # Infrastructure services
```

## Development Workflow

1. Create feature branch from `main`
2. Implement changes with tests
3. Run linting and tests
4. Submit PR for review
5. Merge after approval

## Phase 1 MVP Features
- [x] User registration & authentication
- [x] Course marketplace
- [x] Payment integration
- [x] Video/PDF player
- [x] Progress tracking
- [ ] Quiz system
- [ ] Discussion forums
- [ ] AI Q&A
- [ ] Instructor dashboard
- [ ] Admin panel

## Contributing
Please read CONTRIBUTING.md for details on our code of conduct and development process.

## License
Proprietary - All rights reserved