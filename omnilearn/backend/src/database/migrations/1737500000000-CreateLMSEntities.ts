import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLMSEntities1737500000000 implements MigrationInterface {
  name = 'CreateLMSEntities1737500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Update users table with new fields
    await queryRunner.query(`ALTER TABLE "users" ADD "deletedAt" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "users" ADD "headline" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "website" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "linkedin" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "twitter" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "youtube" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "facebook" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "country" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "language" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "preferredLanguage" character varying NOT NULL DEFAULT 'en'`);
    await queryRunner.query(`ALTER TABLE "users" ADD "timezone" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "expertise" text`);
    await queryRunner.query(`ALTER TABLE "users" ADD "interests" text`);
    await queryRunner.query(`ALTER TABLE "users" ADD "emailNotifications" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "users" ADD "pushNotifications" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "users" ADD "smsNotifications" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "users" ADD "totalPoints" integer NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "users" ADD "level" integer NOT NULL DEFAULT '1'`);
    await queryRunner.query(`ALTER TABLE "users" ADD "badges" text`);
    await queryRunner.query(`ALTER TABLE "users" ADD "instructorRevenue" numeric(10,2) NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "users" ADD "instructorRating" numeric(5,2) NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "users" ADD "instructorTotalReviews" integer NOT NULL DEFAULT '0'`);

    // Create categories table
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "slug" character varying NOT NULL,
        "description" text,
        "icon" character varying,
        "image" character varying,
        "color" character varying,
        "isActive" boolean NOT NULL DEFAULT true,
        "isFeatured" boolean NOT NULL DEFAULT false,
        "sortOrder" integer NOT NULL DEFAULT '0',
        "courseCount" integer NOT NULL DEFAULT '0',
        "parentId" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_categories_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_categories" PRIMARY KEY ("id")
      )
    `);

    // Create closure table for category hierarchy
    await queryRunner.query(`
      CREATE TABLE "category_closure" (
        "id_ancestor" uuid NOT NULL,
        "id_descendant" uuid NOT NULL,
        CONSTRAINT "PK_category_closure" PRIMARY KEY ("id_ancestor", "id_descendant")
      )
    `);

    // Update courses table
    await queryRunner.query(`ALTER TABLE "courses" ADD "slug" character varying NOT NULL`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "categoryId" uuid`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "platformCommission" numeric(5,2) NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "totalLessons" integer NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "totalQuizzes" integer NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "totalVideoDuration" integer NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "targetAudience" text`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "language" character varying`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "subtitleLanguages" character varying`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "certificateTemplate" character varying`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "certificateEnabled" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "passingGrade" integer NOT NULL DEFAULT '80'`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "isFeatured" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "isTrending" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "deletedAt" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "lastUpdatedAt" TIMESTAMP`);

    // Create lessons table
    await queryRunner.query(`
      CREATE TABLE "lessons" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "slug" character varying NOT NULL,
        "description" text,
        "courseId" uuid NOT NULL,
        "type" character varying NOT NULL DEFAULT 'video',
        "status" character varying NOT NULL DEFAULT 'draft',
        "sortOrder" integer NOT NULL,
        "duration" integer NOT NULL DEFAULT '0',
        "videoUrl" character varying,
        "videoProvider" character varying,
        "content" text,
        "pdfUrl" character varying,
        "audioUrl" character varying,
        "thumbnailUrl" character varying,
        "attachments" text,
        "resources" text,
        "isFree" boolean NOT NULL DEFAULT false,
        "isPublished" boolean NOT NULL DEFAULT true,
        "isMandatory" boolean NOT NULL DEFAULT false,
        "quizId" uuid,
        "liveSessionUrl" character varying,
        "liveSessionStartAt" TIMESTAMP,
        "liveSessionEndAt" TIMESTAMP,
        "liveSessionRecordingUrl" character varying,
        "liveSessionDetails" text,
        "viewCount" integer NOT NULL DEFAULT '0',
        "completionCount" integer NOT NULL DEFAULT '0',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "publishedAt" TIMESTAMP,
        CONSTRAINT "UQ_lessons_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_lessons" PRIMARY KEY ("id")
      )
    `);

    // Create lesson_progress table
    await queryRunner.query(`
      CREATE TABLE "lesson_progress" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "lessonId" uuid NOT NULL,
        "enrollmentId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'not_started',
        "progressPercentage" numeric(5,2) NOT NULL DEFAULT '0',
        "watchTime" integer NOT NULL DEFAULT '0',
        "lastWatchedPosition" integer,
        "viewCount" integer NOT NULL DEFAULT '0',
        "completedAt" TIMESTAMP,
        "notes" text,
        "bookmarks" text,
        "startedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "lastAccessedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_lesson_progress_user_lesson" UNIQUE ("userId", "lessonId"),
        CONSTRAINT "PK_lesson_progress" PRIMARY KEY ("id")
      )
    `);

    // Create quizzes table
    await queryRunner.query(`
      CREATE TABLE "quizzes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "description" text,
        "courseId" uuid NOT NULL,
        "type" character varying NOT NULL DEFAULT 'practice',
        "status" character varying NOT NULL DEFAULT 'draft',
        "maxAttempts" integer NOT NULL DEFAULT '1',
        "timeLimitMinutes" integer NOT NULL DEFAULT '60',
        "passingScore" integer NOT NULL DEFAULT '70',
        "shuffleQuestions" boolean NOT NULL DEFAULT true,
        "shuffleAnswers" boolean NOT NULL DEFAULT true,
        "showCorrectAnswers" boolean NOT NULL DEFAULT true,
        "showScoreImmediately" boolean NOT NULL DEFAULT false,
        "allowReview" boolean NOT NULL DEFAULT true,
        "instructions" character varying,
        "successMessage" character varying,
        "failureMessage" character varying,
        "totalQuestions" integer NOT NULL DEFAULT '0',
        "totalPoints" integer NOT NULL DEFAULT '0',
        "attemptCount" integer NOT NULL DEFAULT '0',
        "averageScore" numeric(5,2) NOT NULL DEFAULT '0',
        "availableFrom" TIMESTAMP,
        "availableUntil" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_quizzes" PRIMARY KEY ("id")
      )
    `);

    // Create quiz_questions table
    await queryRunner.query(`
      CREATE TABLE "quiz_questions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "quizId" uuid NOT NULL,
        "question" text NOT NULL,
        "type" character varying NOT NULL DEFAULT 'multiple_choice',
        "difficulty" character varying NOT NULL DEFAULT 'medium',
        "points" integer NOT NULL DEFAULT '1',
        "sortOrder" integer NOT NULL,
        "imageUrl" character varying,
        "audioUrl" character varying,
        "explanation" text,
        "hint" text,
        "correctAnswer" text,
        "matchingPairs" text,
        "correctOrder" text,
        "fillInBlanks" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "isRequired" boolean NOT NULL DEFAULT false,
        "tags" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_quiz_questions" PRIMARY KEY ("id")
      )
    `);

    // Create quiz_answers table
    await queryRunner.query(`
      CREATE TABLE "quiz_answers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "questionId" uuid NOT NULL,
        "answerText" text NOT NULL,
        "isCorrect" boolean NOT NULL DEFAULT false,
        "sortOrder" integer NOT NULL,
        "imageUrl" character varying,
        "feedback" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_quiz_answers" PRIMARY KEY ("id")
      )
    `);

    // Create quiz_attempts table
    await queryRunner.query(`
      CREATE TABLE "quiz_attempts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "quizId" uuid NOT NULL,
        "enrollmentId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'in_progress',
        "attemptNumber" integer NOT NULL DEFAULT '1',
        "score" numeric(5,2) NOT NULL DEFAULT '0',
        "pointsEarned" integer NOT NULL DEFAULT '0',
        "totalPoints" integer NOT NULL DEFAULT '0',
        "correctAnswers" integer NOT NULL DEFAULT '0',
        "incorrectAnswers" integer NOT NULL DEFAULT '0',
        "unansweredQuestions" integer NOT NULL DEFAULT '0',
        "isPassed" boolean NOT NULL DEFAULT false,
        "answers" text,
        "questionOrder" text,
        "startedAt" TIMESTAMP NOT NULL,
        "completedAt" TIMESTAMP,
        "timeSpentSeconds" integer NOT NULL DEFAULT '0',
        "feedback" character varying,
        "ipAddress" character varying,
        "userAgent" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_quiz_attempts" PRIMARY KEY ("id")
      )
    `);

    // Create discussions table
    await queryRunner.query(`
      CREATE TABLE "discussions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "content" text NOT NULL,
        "authorId" uuid NOT NULL,
        "courseId" uuid NOT NULL,
        "lessonId" uuid,
        "type" character varying NOT NULL DEFAULT 'discussion',
        "status" character varying NOT NULL DEFAULT 'open',
        "isPinned" boolean NOT NULL DEFAULT false,
        "isLocked" boolean NOT NULL DEFAULT false,
        "isAnonymous" boolean NOT NULL DEFAULT false,
        "viewCount" integer NOT NULL DEFAULT '0',
        "replyCount" integer NOT NULL DEFAULT '0',
        "likeCount" integer NOT NULL DEFAULT '0',
        "likedBy" text,
        "tags" text,
        "attachments" text,
        "acceptedReplyId" character varying,
        "lastReplyAt" TIMESTAMP,
        "lastReplyById" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "editedAt" TIMESTAMP,
        CONSTRAINT "PK_discussions" PRIMARY KEY ("id")
      )
    `);

    // Create discussion_replies table
    await queryRunner.query(`
      CREATE TABLE "discussion_replies" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "content" text NOT NULL,
        "discussionId" uuid NOT NULL,
        "authorId" uuid NOT NULL,
        "parentId" uuid,
        "isAccepted" boolean NOT NULL DEFAULT false,
        "isInstructorReply" boolean NOT NULL DEFAULT false,
        "isAnonymous" boolean NOT NULL DEFAULT false,
        "likeCount" integer NOT NULL DEFAULT '0',
        "likedBy" text,
        "attachments" text,
        "isEdited" boolean NOT NULL DEFAULT false,
        "editedAt" TIMESTAMP,
        "isDeleted" boolean NOT NULL DEFAULT false,
        "deletedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_discussion_replies" PRIMARY KEY ("id")
      )
    `);

    // Create certificates table
    await queryRunner.query(`
      CREATE TABLE "certificates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "certificateNumber" character varying NOT NULL,
        "userId" uuid NOT NULL,
        "courseId" uuid NOT NULL,
        "enrollmentId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'issued',
        "certificateUrl" character varying NOT NULL,
        "pdfUrl" character varying,
        "imageUrl" character varying,
        "metadata" text NOT NULL,
        "templateId" character varying,
        "verificationUrl" character varying,
        "qrCodeUrl" character varying,
        "issuedAt" TIMESTAMP NOT NULL,
        "expiresAt" TIMESTAMP,
        "revokedAt" TIMESTAMP,
        "revokedReason" character varying,
        "blockchainHash" character varying,
        "blockchainNetwork" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_certificates_number" UNIQUE ("certificateNumber"),
        CONSTRAINT "UQ_certificates_user_course" UNIQUE ("userId", "courseId"),
        CONSTRAINT "PK_certificates" PRIMARY KEY ("id")
      )
    `);

    // Create reviews table
    await queryRunner.query(`
      CREATE TABLE "reviews" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "courseId" uuid NOT NULL,
        "enrollmentId" uuid NOT NULL,
        "rating" integer NOT NULL,
        "title" character varying NOT NULL,
        "content" text NOT NULL,
        "status" character varying NOT NULL DEFAULT 'pending',
        "helpfulCount" integer NOT NULL DEFAULT '0',
        "helpfulVoters" text,
        "unhelpfulCount" integer NOT NULL DEFAULT '0',
        "unhelpfulVoters" text,
        "detailedRatings" text,
        "courseCompletionPercentage" numeric(5,2),
        "instructorResponse" character varying,
        "instructorResponseAt" TIMESTAMP,
        "isVerifiedPurchase" boolean NOT NULL DEFAULT false,
        "isFeatured" boolean NOT NULL DEFAULT false,
        "moderationNotes" character varying,
        "rejectionReason" character varying,
        "flagReason" character varying,
        "flaggedBy" character varying,
        "flaggedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "editedAt" TIMESTAMP,
        "approvedAt" TIMESTAMP,
        "approvedBy" character varying,
        CONSTRAINT "UQ_reviews_user_course" UNIQUE ("userId", "courseId"),
        CONSTRAINT "PK_reviews" PRIMARY KEY ("id")
      )
    `);

    // Create notifications table
    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "type" character varying NOT NULL,
        "title" character varying NOT NULL,
        "message" text NOT NULL,
        "priority" character varying NOT NULL DEFAULT 'medium',
        "channels" text NOT NULL DEFAULT 'in_app',
        "metadata" text,
        "actionUrl" character varying,
        "actionText" character varying,
        "imageUrl" character varying,
        "isRead" boolean NOT NULL DEFAULT false,
        "readAt" TIMESTAMP,
        "isArchived" boolean NOT NULL DEFAULT false,
        "archivedAt" TIMESTAMP,
        "deliveryStatus" text,
        "expiresAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_notifications" PRIMARY KEY ("id")
      )
    `);

    // Create vouchers table
    await queryRunner.query(`
      CREATE TABLE "vouchers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "code" character varying NOT NULL,
        "name" character varying NOT NULL,
        "description" text,
        "type" character varying NOT NULL,
        "value" numeric(10,2) NOT NULL,
        "status" character varying NOT NULL DEFAULT 'active',
        "scope" character varying NOT NULL DEFAULT 'all_courses',
        "applicableCourseIds" text,
        "applicableCategoryIds" text,
        "applicableInstructorIds" text,
        "minimumPurchaseAmount" integer,
        "maximumDiscountAmount" integer,
        "usageLimit" integer NOT NULL DEFAULT '1',
        "usedCount" integer NOT NULL DEFAULT '0',
        "usageLimitPerUser" integer NOT NULL DEFAULT '1',
        "validFrom" TIMESTAMP NOT NULL,
        "validUntil" TIMESTAMP NOT NULL,
        "createdById" uuid,
        "usageHistory" text,
        "metadata" text,
        "isStackable" boolean NOT NULL DEFAULT false,
        "isPublic" boolean NOT NULL DEFAULT false,
        "requiresAuth" boolean NOT NULL DEFAULT true,
        "allowedUserIds" text,
        "excludedUserIds" text,
        "terms" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_vouchers_code" UNIQUE ("code"),
        CONSTRAINT "PK_vouchers" PRIMARY KEY ("id")
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX "IDX_categories_slug" ON "categories" ("slug")`);
    await queryRunner.query(`CREATE INDEX "IDX_categories_isActive" ON "categories" ("isActive")`);
    await queryRunner.query(`CREATE INDEX "IDX_courses_categoryId" ON "courses" ("categoryId")`);
    await queryRunner.query(`CREATE INDEX "IDX_courses_slug" ON "courses" ("slug")`);
    await queryRunner.query(`CREATE INDEX "IDX_courses_price" ON "courses" ("price")`);
    await queryRunner.query(`CREATE INDEX "IDX_lessons_courseId_sortOrder" ON "lessons" ("courseId", "sortOrder")`);
    await queryRunner.query(`CREATE INDEX "IDX_lessons_status" ON "lessons" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_lessons_type" ON "lessons" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_lesson_progress_userId_lessonId" ON "lesson_progress" ("userId", "lessonId")`);
    await queryRunner.query(`CREATE INDEX "IDX_lesson_progress_enrollmentId" ON "lesson_progress" ("enrollmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_lesson_progress_status" ON "lesson_progress" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_quizzes_courseId" ON "quizzes" ("courseId")`);
    await queryRunner.query(`CREATE INDEX "IDX_quizzes_status" ON "quizzes" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_quizzes_type" ON "quizzes" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_questions_quizId_sortOrder" ON "quiz_questions" ("quizId", "sortOrder")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_questions_type" ON "quiz_questions" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_answers_questionId_sortOrder" ON "quiz_answers" ("questionId", "sortOrder")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_attempts_userId_quizId" ON "quiz_attempts" ("userId", "quizId")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_attempts_enrollmentId" ON "quiz_attempts" ("enrollmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_attempts_status" ON "quiz_attempts" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_quiz_attempts_startedAt" ON "quiz_attempts" ("startedAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussions_courseId" ON "discussions" ("courseId")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussions_authorId" ON "discussions" ("authorId")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussions_status" ON "discussions" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussions_type" ON "discussions" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussions_createdAt" ON "discussions" ("createdAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussion_replies_discussionId" ON "discussion_replies" ("discussionId")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussion_replies_authorId" ON "discussion_replies" ("authorId")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussion_replies_parentId" ON "discussion_replies" ("parentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_discussion_replies_createdAt" ON "discussion_replies" ("createdAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_certificateNumber" ON "certificates" ("certificateNumber")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_userId" ON "certificates" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_courseId" ON "certificates" ("courseId")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_status" ON "certificates" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_reviews_courseId_rating" ON "reviews" ("courseId", "rating")`);
    await queryRunner.query(`CREATE INDEX "IDX_reviews_userId" ON "reviews" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_reviews_status" ON "reviews" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_reviews_createdAt" ON "reviews" ("createdAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_notifications_userId_isRead" ON "notifications" ("userId", "isRead")`);
    await queryRunner.query(`CREATE INDEX "IDX_notifications_userId_createdAt" ON "notifications" ("userId", "createdAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_notifications_type" ON "notifications" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_notifications_priority" ON "notifications" ("priority")`);
    await queryRunner.query(`CREATE INDEX "IDX_vouchers_code" ON "vouchers" ("code")`);
    await queryRunner.query(`CREATE INDEX "IDX_vouchers_status" ON "vouchers" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_vouchers_validFrom_validUntil" ON "vouchers" ("validFrom", "validUntil")`);

    // Add foreign key constraints
    await queryRunner.query(`ALTER TABLE "categories" ADD CONSTRAINT "FK_categories_parent" FOREIGN KEY ("parentId") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "category_closure" ADD CONSTRAINT "FK_category_closure_ancestor" FOREIGN KEY ("id_ancestor") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "category_closure" ADD CONSTRAINT "FK_category_closure_descendant" FOREIGN KEY ("id_descendant") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "courses" ADD CONSTRAINT "FK_courses_category" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lessons" ADD CONSTRAINT "FK_lessons_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lessons" ADD CONSTRAINT "FK_lessons_quiz" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" ADD CONSTRAINT "FK_lesson_progress_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" ADD CONSTRAINT "FK_lesson_progress_lesson" FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" ADD CONSTRAINT "FK_lesson_progress_enrollment" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quizzes" ADD CONSTRAINT "FK_quizzes_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quiz_questions" ADD CONSTRAINT "FK_quiz_questions_quiz" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quiz_answers" ADD CONSTRAINT "FK_quiz_answers_question" FOREIGN KEY ("questionId") REFERENCES "quiz_questions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" ADD CONSTRAINT "FK_quiz_attempts_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" ADD CONSTRAINT "FK_quiz_attempts_quiz" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" ADD CONSTRAINT "FK_quiz_attempts_enrollment" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussions" ADD CONSTRAINT "FK_discussions_author" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussions" ADD CONSTRAINT "FK_discussions_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussions" ADD CONSTRAINT "FK_discussions_lesson" FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" ADD CONSTRAINT "FK_discussion_replies_discussion" FOREIGN KEY ("discussionId") REFERENCES "discussions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" ADD CONSTRAINT "FK_discussion_replies_author" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" ADD CONSTRAINT "FK_discussion_replies_parent" FOREIGN KEY ("parentId") REFERENCES "discussion_replies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "certificates" ADD CONSTRAINT "FK_certificates_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "certificates" ADD CONSTRAINT "FK_certificates_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "certificates" ADD CONSTRAINT "FK_certificates_enrollment" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_reviews_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_reviews_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_reviews_enrollment" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "notifications" ADD CONSTRAINT "FK_notifications_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "vouchers" ADD CONSTRAINT "FK_vouchers_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);

    // Add unique constraint for course slug
    await queryRunner.query(`ALTER TABLE "courses" ADD CONSTRAINT "UQ_courses_slug" UNIQUE ("slug")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "vouchers" DROP CONSTRAINT "FK_vouchers_createdBy"`);
    await queryRunner.query(`ALTER TABLE "notifications" DROP CONSTRAINT "FK_notifications_user"`);
    await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_reviews_enrollment"`);
    await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_reviews_course"`);
    await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_reviews_user"`);
    await queryRunner.query(`ALTER TABLE "certificates" DROP CONSTRAINT "FK_certificates_enrollment"`);
    await queryRunner.query(`ALTER TABLE "certificates" DROP CONSTRAINT "FK_certificates_course"`);
    await queryRunner.query(`ALTER TABLE "certificates" DROP CONSTRAINT "FK_certificates_user"`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" DROP CONSTRAINT "FK_discussion_replies_parent"`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" DROP CONSTRAINT "FK_discussion_replies_author"`);
    await queryRunner.query(`ALTER TABLE "discussion_replies" DROP CONSTRAINT "FK_discussion_replies_discussion"`);
    await queryRunner.query(`ALTER TABLE "discussions" DROP CONSTRAINT "FK_discussions_lesson"`);
    await queryRunner.query(`ALTER TABLE "discussions" DROP CONSTRAINT "FK_discussions_course"`);
    await queryRunner.query(`ALTER TABLE "discussions" DROP CONSTRAINT "FK_discussions_author"`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" DROP CONSTRAINT "FK_quiz_attempts_enrollment"`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" DROP CONSTRAINT "FK_quiz_attempts_quiz"`);
    await queryRunner.query(`ALTER TABLE "quiz_attempts" DROP CONSTRAINT "FK_quiz_attempts_user"`);
    await queryRunner.query(`ALTER TABLE "quiz_answers" DROP CONSTRAINT "FK_quiz_answers_question"`);
    await queryRunner.query(`ALTER TABLE "quiz_questions" DROP CONSTRAINT "FK_quiz_questions_quiz"`);
    await queryRunner.query(`ALTER TABLE "quizzes" DROP CONSTRAINT "FK_quizzes_course"`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" DROP CONSTRAINT "FK_lesson_progress_enrollment"`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" DROP CONSTRAINT "FK_lesson_progress_lesson"`);
    await queryRunner.query(`ALTER TABLE "lesson_progress" DROP CONSTRAINT "FK_lesson_progress_user"`);
    await queryRunner.query(`ALTER TABLE "lessons" DROP CONSTRAINT "FK_lessons_quiz"`);
    await queryRunner.query(`ALTER TABLE "lessons" DROP CONSTRAINT "FK_lessons_course"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_courses_category"`);
    await queryRunner.query(`ALTER TABLE "category_closure" DROP CONSTRAINT "FK_category_closure_descendant"`);
    await queryRunner.query(`ALTER TABLE "category_closure" DROP CONSTRAINT "FK_category_closure_ancestor"`);
    await queryRunner.query(`ALTER TABLE "categories" DROP CONSTRAINT "FK_categories_parent"`);

    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_vouchers_validFrom_validUntil"`);
    await queryRunner.query(`DROP INDEX "IDX_vouchers_status"`);
    await queryRunner.query(`DROP INDEX "IDX_vouchers_code"`);
    await queryRunner.query(`DROP INDEX "IDX_notifications_priority"`);
    await queryRunner.query(`DROP INDEX "IDX_notifications_type"`);
    await queryRunner.query(`DROP INDEX "IDX_notifications_userId_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_notifications_userId_isRead"`);
    await queryRunner.query(`DROP INDEX "IDX_reviews_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_reviews_status"`);
    await queryRunner.query(`DROP INDEX "IDX_reviews_userId"`);
    await queryRunner.query(`DROP INDEX "IDX_reviews_courseId_rating"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_status"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_courseId"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_userId"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_certificateNumber"`);
    await queryRunner.query(`DROP INDEX "IDX_discussion_replies_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_discussion_replies_parentId"`);
    await queryRunner.query(`DROP INDEX "IDX_discussion_replies_authorId"`);
    await queryRunner.query(`DROP INDEX "IDX_discussion_replies_discussionId"`);
    await queryRunner.query(`DROP INDEX "IDX_discussions_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_discussions_type"`);
    await queryRunner.query(`DROP INDEX "IDX_discussions_status"`);
    await queryRunner.query(`DROP INDEX "IDX_discussions_authorId"`);
    await queryRunner.query(`DROP INDEX "IDX_discussions_courseId"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_attempts_startedAt"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_attempts_status"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_attempts_enrollmentId"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_attempts_userId_quizId"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_answers_questionId_sortOrder"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_questions_type"`);
    await queryRunner.query(`DROP INDEX "IDX_quiz_questions_quizId_sortOrder"`);
    await queryRunner.query(`DROP INDEX "IDX_quizzes_type"`);
    await queryRunner.query(`DROP INDEX "IDX_quizzes_status"`);
    await queryRunner.query(`DROP INDEX "IDX_quizzes_courseId"`);
    await queryRunner.query(`DROP INDEX "IDX_lesson_progress_status"`);
    await queryRunner.query(`DROP INDEX "IDX_lesson_progress_enrollmentId"`);
    await queryRunner.query(`DROP INDEX "IDX_lesson_progress_userId_lessonId"`);
    await queryRunner.query(`DROP INDEX "IDX_lessons_type"`);
    await queryRunner.query(`DROP INDEX "IDX_lessons_status"`);
    await queryRunner.query(`DROP INDEX "IDX_lessons_courseId_sortOrder"`);
    await queryRunner.query(`DROP INDEX "IDX_courses_price"`);
    await queryRunner.query(`DROP INDEX "IDX_courses_slug"`);
    await queryRunner.query(`DROP INDEX "IDX_courses_categoryId"`);
    await queryRunner.query(`DROP INDEX "IDX_categories_isActive"`);
    await queryRunner.query(`DROP INDEX "IDX_categories_slug"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "vouchers"`);
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP TABLE "reviews"`);
    await queryRunner.query(`DROP TABLE "certificates"`);
    await queryRunner.query(`DROP TABLE "discussion_replies"`);
    await queryRunner.query(`DROP TABLE "discussions"`);
    await queryRunner.query(`DROP TABLE "quiz_attempts"`);
    await queryRunner.query(`DROP TABLE "quiz_answers"`);
    await queryRunner.query(`DROP TABLE "quiz_questions"`);
    await queryRunner.query(`DROP TABLE "quizzes"`);
    await queryRunner.query(`DROP TABLE "lesson_progress"`);
    await queryRunner.query(`DROP TABLE "lessons"`);
    await queryRunner.query(`DROP TABLE "category_closure"`);
    await queryRunner.query(`DROP TABLE "categories"`);

    // Drop course columns
    await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "UQ_courses_slug"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "lastUpdatedAt"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "isTrending"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "isFeatured"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "passingGrade"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "certificateEnabled"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "certificateTemplate"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "subtitleLanguages"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "language"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "targetAudience"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "totalVideoDuration"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "totalQuizzes"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "totalLessons"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "platformCommission"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "categoryId"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "slug"`);

    // Drop user columns
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "instructorTotalReviews"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "instructorRating"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "instructorRevenue"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "badges"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "level"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "totalPoints"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "smsNotifications"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "pushNotifications"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "emailNotifications"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "interests"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "expertise"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "timezone"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "preferredLanguage"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "language"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "country"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "facebook"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "youtube"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "twitter"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "linkedin"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "website"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "headline"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deletedAt"`);
  }
}