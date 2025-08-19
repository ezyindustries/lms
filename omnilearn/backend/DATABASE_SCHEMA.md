# OmniLearn Database Schema

## Overview
This document describes the database schema for the OmniLearn LMS platform. The schema is implemented using TypeORM with PostgreSQL.

## Entities

### User
The main user entity that supports multiple roles (student, instructor, admin, moderator, support).
- **Enhanced fields**: profile information, social links, preferences, gamification (points, badges), instructor-specific fields
- **Soft delete support**: Yes
- **Relationships**: Has many enrollments, courses (as instructor), payments, discussions, reviews, certificates, etc.

### Category
Hierarchical course categorization system using closure table pattern.
- **Features**: Nested categories support, featured categories, course counting
- **Relationships**: Has many courses, can have parent/child categories

### Course
The main course entity with comprehensive marketplace features.
- **Key fields**: pricing, commission, content metrics, multi-language support, certificate settings
- **Status management**: draft, published, archived
- **Soft delete support**: Yes
- **Relationships**: Belongs to instructor and category, has many lessons, quizzes, enrollments, reviews

### Lesson
Individual learning units within a course.
- **Types**: video, text, PDF, audio, quiz, assignment, live session
- **Features**: progress tracking, attachments, resources, live session support
- **Relationships**: Belongs to course, has many progress records

### LessonProgress
Tracks individual user progress for each lesson.
- **Features**: watch time tracking, bookmarks, notes, completion status
- **Unique constraint**: userId + lessonId

### Quiz
Assessment system for courses.
- **Types**: practice, graded, final exam, diagnostic
- **Features**: time limits, attempt limits, question shuffling, passing scores
- **Relationships**: Belongs to course, has many questions and attempts

### QuizQuestion
Individual questions within a quiz.
- **Types**: multiple choice, true/false, short answer, essay, matching, ordering, fill-in-blank
- **Features**: difficulty levels, points, explanations, media support

### QuizAnswer
Answer options for quiz questions.
- **Features**: feedback, correct answer marking, ordering

### QuizAttempt
Records of user attempts on quizzes.
- **Features**: scoring, time tracking, answer storage, IP/user agent logging
- **Status**: in_progress, completed, timed_out, abandoned

### Enrollment
Links users to courses they've enrolled in.
- **Features**: progress tracking, completion status, certificate generation
- **Unique constraint**: studentId + courseId
- **Relationships**: Links user, course, and payment

### Payment
Transaction records for course purchases.
- **Features**: multiple payment methods, metadata storage, refund support
- **Status tracking**: pending, processing, completed, failed, cancelled, refunded

### Discussion
Forum/discussion system for courses.
- **Types**: question, discussion, announcement, resource
- **Features**: pinning, locking, anonymous posting, like system
- **Relationships**: Belongs to course and author, may have accepted reply

### DiscussionReply
Replies to discussions with threading support.
- **Features**: nested replies, instructor marking, like system
- **Soft delete**: Supported (isDeleted flag)

### Certificate
Course completion certificates.
- **Features**: unique certificate numbers, verification URLs, blockchain support (optional)
- **Unique constraint**: userId + courseId
- **Status**: issued, revoked, expired

### Review
Course rating and review system.
- **Features**: detailed ratings, helpful voting, instructor responses
- **Status**: pending, approved, rejected, flagged
- **Unique constraint**: userId + courseId

### Notification
Multi-channel notification system.
- **Types**: Various course, learning, discussion, payment related types
- **Channels**: in-app, email, push, SMS
- **Features**: priority levels, delivery tracking, expiration

### Voucher
Discount voucher/coupon system.
- **Types**: percentage, fixed amount, free course
- **Scope**: all courses, specific courses/categories/instructors
- **Features**: usage limits, validity periods, stacking rules

## Indexes
All entities have appropriate indexes for:
- Foreign key relationships
- Status fields
- Timestamps (for sorting)
- Unique identifiers (slugs, codes)
- Search fields

## Migrations
1. **1737499600000-AddAuth0IdToUser**: Adds Auth0 integration support
2. **1737500000000-CreateLMSEntities**: Creates all LMS-specific tables and relationships

## Running Migrations
```bash
# Run all pending migrations
npm run migration:run

# Generate a new migration
npm run migration:generate -- src/database/migrations/YourMigrationName

# Revert last migration
npm run migration:revert
```

## Seeding Data
```bash
# Seed the database with sample data
npm run seed
```

## Key Design Decisions

1. **Soft Deletes**: Implemented on User, Course, and implicitly on DiscussionReply
2. **Hierarchical Data**: Categories use closure table pattern for efficient querying
3. **JSON Fields**: Used for flexible metadata storage (SimpleJSON type)
4. **Status Enums**: All entities use TypeScript enums for status management
5. **Cascade Options**: Carefully configured to prevent accidental data loss
6. **Unique Constraints**: Prevent duplicate enrollments, reviews, and certificates
7. **Performance**: Strategic indexes on frequently queried fields

## Security Considerations

1. **Password Storage**: Bcrypt hashing with salt rounds
2. **Sensitive Data**: @Exclude decorators on password fields
3. **Auth Integration**: Support for Auth0 and JWT
4. **Input Validation**: Class-validator decorators (to be added in DTOs)
5. **SQL Injection**: TypeORM parameterized queries

## Future Enhancements

1. **Full-text Search**: Consider adding PostgreSQL full-text search
2. **Audit Logs**: Add comprehensive audit trail entity
3. **Analytics**: Add dedicated analytics/reporting tables
4. **Caching**: Redis integration for frequently accessed data
5. **Internationalization**: Multi-language content support