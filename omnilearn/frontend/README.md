# OmniLearn Frontend

This is the frontend application for OmniLearn - a comprehensive learning platform that combines LMS, course marketplace, community discussions, micro-learning, and AI-powered Q&A.

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **UI Components**: Custom components with class-variance-authority
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/              # Next.js App Router pages and layouts
├── components/       # Reusable React components
│   └── ui/          # Base UI components
├── hooks/           # Custom React hooks
├── services/        # API services and external integrations
├── types/           # TypeScript type definitions
├── utils/           # Utility functions and helpers
└── public/          # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Check TypeScript types

## Environment Variables

Copy `.env.example` to `.env.local` and update the values:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME=OmniLearn
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Code Quality

- ESLint for linting
- Prettier for code formatting
- TypeScript for type safety
- Pre-configured with best practices