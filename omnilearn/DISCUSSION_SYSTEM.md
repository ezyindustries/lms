# Discussion Forum System - Implementation Guide

## Overview

This document provides a comprehensive overview of the discussion forum system implemented for the OmniLearn LMS platform. The system includes threaded discussions, real-time notifications, moderation tools, and advanced features like voting, mentions, and file attachments.

## Features Implemented

### 🎯 Core Features
- ✅ **Threaded Discussions** - Support for nested replies up to 3 levels deep
- ✅ **Discussion Types** - Questions, Discussions, Announcements, Resources
- ✅ **Rich Text Content** - Markdown-like formatting with preview mode
- ✅ **Voting System** - Like/unlike discussions and replies
- ✅ **Subscription System** - Subscribe to discussion notifications
- ✅ **Search & Filtering** - Comprehensive filtering and search capabilities
- ✅ **Moderation Tools** - Pin, lock, close discussions with proper permissions
- ✅ **Anonymous Posting** - Option to post anonymously
- ✅ **Accepted Answers** - Mark replies as accepted solutions

### 🔔 Notification System
- ✅ **In-App Notifications** - Real-time notification dropdown
- ✅ **Email Notifications** - Configurable email alerts for subscribers
- ✅ **Mention System** - @username notifications
- ✅ **Activity Tracking** - Track likes, replies, and accepted answers

### 🛡️ Security & Permissions
- ✅ **Role-Based Access** - Student, Instructor, Admin, Moderator roles
- ✅ **Course Enrollment Check** - Only enrolled users can participate
- ✅ **Soft Delete** - Discussions and replies are soft-deleted
- ✅ **Rate Limiting** - Protected against spam and abuse
- ✅ **Input Validation** - Comprehensive validation and sanitization

### 📱 User Experience
- ✅ **Mobile Responsive** - Optimized for all screen sizes
- ✅ **Accessibility** - ARIA labels and keyboard navigation
- ✅ **SEO Friendly** - Proper meta tags and structured URLs
- ✅ **Real-time Updates** - Live updates for new replies and likes

## Backend Implementation

### Database Schema

#### Core Entities
```typescript
// Discussion Entity
- id: UUID (Primary Key)
- title: string
- content: text
- authorId: UUID (Foreign Key -> users.id)
- courseId: UUID (Foreign Key -> courses.id)
- lessonId: UUID (Optional, Foreign Key -> lessons.id)
- type: enum (question, discussion, announcement, resource)
- status: enum (open, closed, resolved, pinned)
- isPinned: boolean
- isLocked: boolean
- isAnonymous: boolean
- viewCount: number
- replyCount: number
- likeCount: number
- tags: string[]
- attachments: JSON
- acceptedReplyId: UUID (Optional)
- lastReplyAt: timestamp
- createdAt: timestamp
- updatedAt: timestamp
- editedAt: timestamp (Optional)
```

```typescript
// Discussion Reply Entity
- id: UUID (Primary Key)
- content: text
- discussionId: UUID (Foreign Key -> discussions.id)
- authorId: UUID (Foreign Key -> users.id)
- parentId: UUID (Optional, Foreign Key -> discussion_replies.id)
- isAccepted: boolean
- isInstructorReply: boolean
- isAnonymous: boolean
- likeCount: number
- attachments: JSON
- isEdited: boolean
- editedAt: timestamp (Optional)
- isDeleted: boolean
- deletedAt: timestamp (Optional)
- createdAt: timestamp
- updatedAt: timestamp
```

#### Supporting Entities
```typescript
// Discussion Subscriptions
- id: UUID (Primary Key)
- discussionId: UUID (Foreign Key)
- userId: UUID (Foreign Key)
- emailNotifications: boolean
- inAppNotifications: boolean
- createdAt: timestamp

// Discussion Likes
- id: UUID (Primary Key)
- targetId: UUID (discussionId or replyId)
- type: enum (discussion, reply)
- userId: UUID (Foreign Key)
- createdAt: timestamp
```

### API Endpoints

#### Discussion Management
```bash
# Get course discussions
GET /courses/:courseId/discussions
Query params: page, limit, type, status, search, sortBy, sortOrder, etc.

# Create discussion
POST /courses/:courseId/discussions
Body: { title, content, type, lessonId?, isAnonymous?, tags?, attachments? }

# Get single discussion
GET /discussions/:id

# Update discussion
PUT /discussions/:id
Body: { title?, content?, tags?, attachments? }

# Delete discussion
DELETE /discussions/:id
```

#### Reply Management
```bash
# Create reply
POST /discussions/:id/replies
Body: { content, parentId?, isAnonymous?, attachments? }

# Update reply
PUT /discussions/replies/:replyId
Body: { content?, attachments? }

# Delete reply
DELETE /discussions/replies/:replyId
```

#### Interaction Endpoints
```bash
# Like/Unlike
POST /discussions/:id/like
POST /discussions/replies/:replyId/like

# Subscribe/Unsubscribe
POST /discussions/:id/subscribe
DELETE /discussions/:id/subscribe

# Moderation
POST /discussions/:id/moderate/:action
Actions: pin, unpin, lock, unlock, close, reopen

# Accept Answer
POST /discussions/:discussionId/replies/:replyId/accept
```

### Service Architecture

#### DiscussionsService
```typescript
class DiscussionsService {
  // Core CRUD operations
  findAllByCourse(courseId, userId, filters)
  findOne(id, userId)
  create(courseId, userId, createDto)
  update(id, userId, updateDto)
  remove(id, userId)
  
  // Reply management
  createReply(discussionId, userId, createDto)
  updateReply(replyId, userId, updateDto)
  removeReply(replyId, userId)
  
  // Interactions
  toggleLike(targetId, userId, type)
  subscribe(discussionId, userId)
  unsubscribe(discussionId, userId)
  
  // Moderation
  moderateDiscussion(id, userId, action)
  markReplyAsAccepted(discussionId, replyId, userId)
  
  // Utility methods
  checkCourseAccess(courseId, userId)
  addLikeInformation(discussions, userId)
  getReplyNestingLevel(replyId)
}
```

#### NotificationsService
```typescript
class NotificationsService {
  // Discussion notifications
  notifyDiscussionReply(discussion, reply, authorId)
  notifyDiscussionLike(discussion, likerId)
  notifyReplyLike(reply, likerId)
  notifyDiscussionResolved(discussion, acceptedReply)
  
  // Mention system
  notifyMention(mentionedUserId, discussion, reply, authorId)
  extractMentions(content): string[]
  findUsersByMentions(mentions): User[]
  
  // User notifications
  getUserNotifications(userId, page, limit, unreadOnly)
  markAsRead(notificationId, userId)
  markAllAsRead(userId)
}
```

## Frontend Implementation

### Component Architecture

```
components/discussions/
├── DiscussionList.tsx          # List of discussions with filtering
├── DiscussionView.tsx          # Single discussion display
├── DiscussionFilters.tsx       # Filter and search interface
├── DiscussionActions.tsx       # Moderation actions
├── CreateDiscussionModal.tsx   # New discussion form
├── ReplyList.tsx               # Threaded reply display
└── ReplyComposer.tsx          # Reply creation form
```

### Key Features

#### Threaded Replies
- Support for 3 levels of nesting
- Collapsible/expandable threads
- Visual indentation for hierarchy
- Reply-to-reply functionality

#### Rich Text Editor
- Markdown-style formatting (**bold**, *italic*, `code`)
- Live preview mode
- File attachment support
- @mention autocomplete

#### Real-time Updates
- Live notification count
- Auto-refresh on new activities
- WebSocket integration ready

#### Advanced Filtering
- Filter by type, status, author
- Search in title and content
- Tag-based filtering
- Sort by activity, creation date, popularity

### State Management

#### Discussion Service
```typescript
// services/discussion.service.ts
export const discussionService = {
  getDiscussions(courseId, filters): Promise<PaginatedDiscussions>
  getDiscussion(discussionId): Promise<Discussion>
  createDiscussion(courseId, data): Promise<Discussion>
  createReply(discussionId, data): Promise<DiscussionReply>
  toggleDiscussionLike(discussionId): Promise<{isLiked, likeCount}>
  toggleReplyLike(replyId): Promise<{isLiked, likeCount}>
  subscribe(discussionId): Promise<void>
  moderate(discussionId, action): Promise<Discussion>
}
```

## Installation & Setup

### Backend Setup

1. **Install Dependencies**
```bash
cd omnilearn/backend
npm install
```

2. **Run Migrations**
```bash
npm run migration:run
```

3. **Update Environment Variables**
```env
# Add to .env
DATABASE_URL=postgresql://...
FRONTEND_URL=http://localhost:3000
EMAIL_SERVICE_API_KEY=your_email_service_key
```

### Frontend Setup

1. **Install Dependencies**
```bash
cd omnilearn/frontend
npm install @tailwindcss/line-clamp
```

2. **Update Tailwind Config**
```javascript
// tailwind.config.ts
plugins: [
  require('@tailwindcss/line-clamp'),
]
```

3. **Add Routes**
The following pages are created:
- `/courses/[courseId]/discussions` - Discussion list
- `/courses/[courseId]/discussions/[discussionId]` - Discussion detail

## Usage Examples

### Creating a Discussion
```typescript
const newDiscussion = await discussionService.createDiscussion(courseId, {
  title: "How to implement authentication?",
  content: "I'm struggling with implementing JWT authentication...",
  type: DiscussionType.QUESTION,
  tags: ["authentication", "jwt", "security"],
  isAnonymous: false
});
```

### Filtering Discussions
```typescript
const discussions = await discussionService.getDiscussions(courseId, {
  type: DiscussionType.QUESTION,
  status: DiscussionStatus.OPEN,
  unanswered: true,
  sortBy: 'createdAt',
  sortOrder: 'DESC',
  page: 1,
  limit: 20
});
```

### Adding Threaded Replies
```typescript
// Reply to discussion
const reply = await discussionService.createReply(discussionId, {
  content: "You can use passport.js for JWT authentication...",
  isAnonymous: false
});

// Reply to reply (nested)
const nestedReply = await discussionService.createReply(discussionId, {
  content: "Thanks for the help!",
  parentId: reply.id,
  isAnonymous: false
});
```

## Security Considerations

### Access Control
- Course enrollment verification for all operations
- Role-based permissions for moderation
- Author verification for edit/delete operations

### Input Validation
- Content sanitization to prevent XSS
- File upload validation and scanning
- Rate limiting on API endpoints

### Privacy Features
- Anonymous posting option
- Soft delete with privacy protection
- GDPR-compliant data handling

## Performance Optimizations

### Database
- Indexes on frequently queried fields
- Pagination for large result sets
- Optimized queries with proper joins

### Frontend
- Lazy loading for nested replies
- Virtual scrolling for large lists
- Image optimization for attachments

### Caching
- Redis caching for frequently accessed data
- CDN for file attachments
- Browser caching for static assets

## Monitoring & Analytics

### Metrics to Track
- Discussion engagement rates
- Reply response times
- User participation levels
- Popular discussion topics

### Logging
- All moderation actions
- User activity patterns
- Error tracking and reporting

## Future Enhancements

### Planned Features
- [ ] Real-time WebSocket updates
- [ ] Advanced file upload with drag-and-drop
- [ ] Discussion templates
- [ ] Automated moderation with AI
- [ ] Integration with external tools
- [ ] Mobile push notifications
- [ ] Discussion analytics dashboard

### Integration Opportunities
- Learning analytics platform
- External community platforms
- Social media sharing
- Video conferencing integration

## Troubleshooting

### Common Issues

1. **Notifications Not Working**
   - Check email service configuration
   - Verify notification preferences
   - Check background job processing

2. **Performance Issues**
   - Review database indexes
   - Check for N+1 query problems
   - Monitor memory usage

3. **Permission Errors**
   - Verify course enrollment
   - Check user roles and permissions
   - Review access control logic

### Debugging Tips
- Enable detailed logging in development
- Use database query analysis tools
- Monitor API response times
- Check frontend console errors

## Conclusion

The discussion forum system provides a comprehensive solution for course-based community interaction. It combines modern web technologies with educational best practices to create an engaging learning environment.

The system is designed to be scalable, secure, and user-friendly, with room for future enhancements and integrations. The modular architecture allows for easy maintenance and extension of features.

For additional support or questions, please refer to the main project documentation or contact the development team.