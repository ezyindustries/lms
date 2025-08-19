import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import { ormconfig } from './ormconfig';
import { User, UserRole, UserStatus } from '../modules/users/entities/user.entity';
import { Category } from '../modules/categories/entities/category.entity';
import { Course, CourseStatus, CourseLevel } from '../modules/courses/entities/course.entity';
import { Lesson, LessonType, LessonStatus } from '../modules/lessons/entities/lesson.entity';
import { Quiz, QuizType, QuizStatus } from '../modules/quizzes/entities/quiz.entity';
import { QuizQuestion, QuestionType, QuestionDifficulty } from '../modules/quizzes/entities/quiz-question.entity';
import { QuizAnswer } from '../modules/quizzes/entities/quiz-answer.entity';
import { Enrollment, EnrollmentStatus } from '../modules/enrollments/entities/enrollment.entity';
import { Payment, PaymentStatus, PaymentMethod } from '../modules/payments/entities/payment.entity';
import { Discussion, DiscussionType, DiscussionStatus } from '../modules/discussions/entities/discussion.entity';
import { DiscussionReply } from '../modules/discussions/entities/discussion-reply.entity';
import { Review, ReviewStatus } from '../modules/reviews/entities/review.entity';
import { Notification, NotificationType, NotificationPriority } from '../modules/notifications/entities/notification.entity';
import { Voucher, VoucherType, VoucherStatus, VoucherScope } from '../modules/vouchers/entities/voucher.entity';
import { LessonProgress, ProgressStatus } from '../modules/lessons/entities/lesson-progress.entity';
import { Certificate, CertificateStatus } from '../modules/certificates/entities/certificate.entity';

const seedDatabase = async () => {
  // Create a new data source instance with seeding configuration
  const dataSource = new DataSource({
    ...ormconfig,
    synchronize: false, // Don't sync, we'll use migrations
  });

  try {
    await dataSource.initialize();
    console.log('Database connection initialized');

    const userRepository = dataSource.getRepository(User);
    const categoryRepository = dataSource.getRepository(Category);
    const courseRepository = dataSource.getRepository(Course);
    const lessonRepository = dataSource.getRepository(Lesson);
    const quizRepository = dataSource.getRepository(Quiz);
    const quizQuestionRepository = dataSource.getRepository(QuizQuestion);
    const quizAnswerRepository = dataSource.getRepository(QuizAnswer);
    const enrollmentRepository = dataSource.getRepository(Enrollment);
    const paymentRepository = dataSource.getRepository(Payment);
    const discussionRepository = dataSource.getRepository(Discussion);
    const discussionReplyRepository = dataSource.getRepository(DiscussionReply);
    const reviewRepository = dataSource.getRepository(Review);
    const notificationRepository = dataSource.getRepository(Notification);
    const voucherRepository = dataSource.getRepository(Voucher);
    const lessonProgressRepository = dataSource.getRepository(LessonProgress);
    const certificateRepository = dataSource.getRepository(Certificate);

    // Clear existing data in correct order
    console.log('Clearing existing data...');
    await certificateRepository.delete({});
    await lessonProgressRepository.delete({});
    await discussionReplyRepository.delete({});
    await discussionRepository.delete({});
    await reviewRepository.delete({});
    await notificationRepository.delete({});
    await quizAnswerRepository.delete({});
    await quizQuestionRepository.delete({});
    await quizRepository.delete({});
    await lessonRepository.delete({});
    await enrollmentRepository.delete({});
    await paymentRepository.delete({});
    await courseRepository.delete({});
    await categoryRepository.delete({});
    await voucherRepository.delete({});
    await userRepository.delete({});

    // Create Users
    console.log('Creating users...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const admin = await userRepository.save({
      email: 'admin@omnilearn.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      phoneNumber: '+1234567890',
      country: 'United States',
      language: 'en',
      preferredLanguage: 'en',
      bio: 'Platform administrator with full access',
      headline: 'OmniLearn Platform Administrator',
    });

    const instructors = [];
    for (let i = 0; i < 5; i++) {
      const instructor = await userRepository.save({
        email: `instructor${i + 1}@omnilearn.com`,
        password: hashedPassword,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        role: UserRole.INSTRUCTOR,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        phoneNumber: faker.phone.number(),
        country: faker.location.country(),
        language: 'en',
        preferredLanguage: 'en',
        bio: faker.lorem.paragraph(),
        headline: faker.person.jobTitle(),
        website: faker.internet.url(),
        linkedin: `https://linkedin.com/in/${faker.internet.userName()}`,
        expertise: [faker.hacker.noun(), faker.hacker.noun(), faker.hacker.noun()],
        instructorRating: faker.number.float({ min: 4.0, max: 5.0, fractionDigits: 1 }),
        instructorTotalReviews: faker.number.int({ min: 10, max: 500 }),
      });
      instructors.push(instructor);
    }

    const students = [];
    for (let i = 0; i < 20; i++) {
      const student = await userRepository.save({
        email: `student${i + 1}@omnilearn.com`,
        password: hashedPassword,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        phoneNumber: faker.phone.number(),
        country: faker.location.country(),
        language: 'en',
        preferredLanguage: 'en',
        bio: faker.lorem.sentence(),
        interests: [faker.hacker.noun(), faker.hacker.noun()],
        totalPoints: faker.number.int({ min: 0, max: 1000 }),
        level: faker.number.int({ min: 1, max: 10 }),
      });
      students.push(student);
    }

    // Create Categories
    console.log('Creating categories...');
    const categoryData = [
      { name: 'Programming', slug: 'programming', description: 'Learn programming languages and software development', icon: '💻' },
      { name: 'Business', slug: 'business', description: 'Business skills and entrepreneurship', icon: '💼' },
      { name: 'Design', slug: 'design', description: 'Graphic design, UI/UX, and creative skills', icon: '🎨' },
      { name: 'Marketing', slug: 'marketing', description: 'Digital marketing and growth strategies', icon: '📈' },
      { name: 'Data Science', slug: 'data-science', description: 'Data analysis, machine learning, and AI', icon: '📊' },
    ];

    const categories = [];
    for (const catData of categoryData) {
      const category = await categoryRepository.save({
        ...catData,
        isActive: true,
        isFeatured: faker.datatype.boolean(),
        courseCount: 0,
      });
      categories.push(category);
    }

    // Create subcategories
    const subCategories = [];
    const programmingCategory = categories[0];
    const subCategoryData = [
      { name: 'Web Development', slug: 'web-development', parent: programmingCategory },
      { name: 'Mobile Development', slug: 'mobile-development', parent: programmingCategory },
      { name: 'Game Development', slug: 'game-development', parent: programmingCategory },
    ];

    for (const subCatData of subCategoryData) {
      const subCategory = await categoryRepository.save({
        ...subCatData,
        description: `Learn ${subCatData.name.toLowerCase()}`,
        isActive: true,
        courseCount: 0,
      });
      subCategories.push(subCategory);
    }

    // Create Courses
    console.log('Creating courses...');
    const courses = [];
    const allCategories = [...categories, ...subCategories];
    
    for (let i = 0; i < 15; i++) {
      const instructor = faker.helpers.arrayElement(instructors);
      const category = faker.helpers.arrayElement(allCategories);
      const price = faker.helpers.arrayElement([0, 29.99, 49.99, 79.99, 99.99, 149.99]);
      
      const course = await courseRepository.save({
        title: faker.helpers.arrayElement([
          'Complete Web Development Bootcamp',
          'Advanced React and Redux',
          'Python for Data Science',
          'Digital Marketing Masterclass',
          'UI/UX Design Fundamentals',
          'Machine Learning A-Z',
          'Business Analytics with Excel',
          'Mobile App Development with Flutter',
          'Photography Masterclass',
          'Project Management Professional',
        ]) + ` - ${faker.company.buzzAdjective()}`,
        slug: faker.helpers.slugify(faker.company.catchPhrase()),
        description: faker.lorem.paragraphs(3),
        shortDescription: faker.lorem.paragraph(),
        instructorId: instructor.id,
        instructor: instructor,
        categoryId: category.id,
        category: category,
        level: faker.helpers.arrayElement(Object.values(CourseLevel)),
        price: price,
        discountPrice: price > 0 ? price * 0.8 : null,
        platformCommission: 30, // 30% platform commission
        duration: faker.number.int({ min: 300, max: 3600 }),
        totalLessons: faker.number.int({ min: 10, max: 50 }),
        totalQuizzes: faker.number.int({ min: 2, max: 10 }),
        totalVideoDuration: faker.number.int({ min: 300, max: 2400 }),
        thumbnail: faker.image.url(),
        previewVideo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        tags: faker.helpers.arrayElements(['beginner', 'intermediate', 'advanced', 'certification', 'hands-on', 'project-based'], 3),
        learningOutcomes: [
          faker.company.catchPhrase(),
          faker.company.catchPhrase(),
          faker.company.catchPhrase(),
          faker.company.catchPhrase(),
        ],
        requirements: [
          'Basic computer skills',
          'Internet connection',
          faker.lorem.sentence(),
        ],
        targetAudience: [
          'Students',
          'Professionals',
          'Entrepreneurs',
        ],
        language: 'English',
        subtitleLanguages: 'English, Spanish, French',
        certificateEnabled: true,
        passingGrade: 70,
        status: CourseStatus.PUBLISHED,
        isFeatured: faker.datatype.boolean(),
        isTrending: faker.datatype.boolean(),
        enrollmentCount: faker.number.int({ min: 0, max: 1000 }),
        averageRating: faker.number.float({ min: 3.5, max: 5.0, fractionDigits: 1 }),
        totalRatings: faker.number.int({ min: 0, max: 500 }),
        publishedAt: faker.date.past(),
      });
      courses.push(course);

      // Update category course count
      category.courseCount += 1;
      await categoryRepository.save(category);
    }

    // Create Lessons for each course
    console.log('Creating lessons...');
    const allLessons = [];
    for (const course of courses) {
      const lessonCount = faker.number.int({ min: 5, max: 15 });
      
      for (let i = 0; i < lessonCount; i++) {
        const lessonType = faker.helpers.arrayElement(Object.values(LessonType));
        const lesson = await lessonRepository.save({
          title: `${faker.hacker.verb()} ${faker.hacker.noun()}`,
          slug: faker.helpers.slugify(`${course.slug}-lesson-${i + 1}`),
          description: faker.lorem.paragraph(),
          courseId: course.id,
          course: course,
          type: lessonType,
          status: LessonStatus.PUBLISHED,
          sortOrder: i + 1,
          duration: faker.number.int({ min: 5, max: 60 }),
          videoUrl: lessonType === LessonType.VIDEO ? faker.image.url() : null,
          videoProvider: lessonType === LessonType.VIDEO ? 'youtube' : null,
          content: lessonType === LessonType.TEXT ? faker.lorem.paragraphs(5) : null,
          pdfUrl: lessonType === LessonType.PDF ? faker.image.url() : null,
          audioUrl: lessonType === LessonType.AUDIO ? faker.image.url() : null,
          thumbnailUrl: faker.image.url(),
          isFree: i === 0, // First lesson is free
          isPublished: true,
          isMandatory: i < 3, // First 3 lessons are mandatory
          viewCount: faker.number.int({ min: 0, max: 1000 }),
          completionCount: faker.number.int({ min: 0, max: 500 }),
          publishedAt: faker.date.past(),
        });
        allLessons.push(lesson);
      }

      // Update course lesson count
      course.totalLessons = lessonCount;
      await courseRepository.save(course);
    }

    // Create Quizzes
    console.log('Creating quizzes...');
    const allQuizzes = [];
    for (const course of courses.slice(0, 10)) { // Create quizzes for first 10 courses
      const quizCount = faker.number.int({ min: 1, max: 3 });
      
      for (let i = 0; i < quizCount; i++) {
        const quiz = await quizRepository.save({
          title: `${course.title} - Quiz ${i + 1}`,
          description: faker.lorem.paragraph(),
          courseId: course.id,
          course: course,
          type: faker.helpers.arrayElement(Object.values(QuizType)),
          status: QuizStatus.PUBLISHED,
          maxAttempts: faker.number.int({ min: 1, max: 3 }),
          timeLimitMinutes: faker.number.int({ min: 15, max: 60 }),
          passingScore: faker.number.int({ min: 60, max: 80 }),
          shuffleQuestions: true,
          shuffleAnswers: true,
          showCorrectAnswers: true,
          showScoreImmediately: true,
          allowReview: true,
          instructions: 'Answer all questions to the best of your ability.',
          successMessage: 'Congratulations! You passed the quiz.',
          failureMessage: 'You did not pass. Please review the material and try again.',
          totalQuestions: 0,
          totalPoints: 0,
        });
        allQuizzes.push(quiz);

        // Create Questions for each quiz
        const questionCount = faker.number.int({ min: 5, max: 15 });
        let totalPoints = 0;
        
        for (let j = 0; j < questionCount; j++) {
          const questionType = faker.helpers.arrayElement([QuestionType.MULTIPLE_CHOICE, QuestionType.TRUE_FALSE]);
          const points = faker.number.int({ min: 1, max: 5 });
          totalPoints += points;
          
          const question = await quizQuestionRepository.save({
            quizId: quiz.id,
            quiz: quiz,
            question: faker.lorem.sentence() + '?',
            type: questionType,
            difficulty: faker.helpers.arrayElement(Object.values(QuestionDifficulty)),
            points: points,
            sortOrder: j + 1,
            explanation: faker.lorem.paragraph(),
            hint: faker.lorem.sentence(),
            isActive: true,
            isRequired: true,
          });

          // Create Answers for multiple choice questions
          if (questionType === QuestionType.MULTIPLE_CHOICE) {
            const answerCount = faker.number.int({ min: 3, max: 5 });
            const correctAnswerIndex = faker.number.int({ min: 0, max: answerCount - 1 });
            
            for (let k = 0; k < answerCount; k++) {
              await quizAnswerRepository.save({
                questionId: question.id,
                question: question,
                answerText: faker.lorem.sentence(),
                isCorrect: k === correctAnswerIndex,
                sortOrder: k + 1,
                feedback: k === correctAnswerIndex ? 'Correct!' : 'Incorrect. Try again.',
              });
            }
          } else if (questionType === QuestionType.TRUE_FALSE) {
            // Create True/False answers
            const isTrue = faker.datatype.boolean();
            await quizAnswerRepository.save({
              questionId: question.id,
              question: question,
              answerText: 'True',
              isCorrect: isTrue,
              sortOrder: 1,
              feedback: isTrue ? 'Correct!' : 'Incorrect.',
            });
            await quizAnswerRepository.save({
              questionId: question.id,
              question: question,
              answerText: 'False',
              isCorrect: !isTrue,
              sortOrder: 2,
              feedback: !isTrue ? 'Correct!' : 'Incorrect.',
            });
          }
        }

        // Update quiz totals
        quiz.totalQuestions = questionCount;
        quiz.totalPoints = totalPoints;
        await quizRepository.save(quiz);
      }

      // Update course quiz count
      course.totalQuizzes = quizCount;
      await courseRepository.save(course);
    }

    // Create Enrollments and Payments
    console.log('Creating enrollments and payments...');
    const enrollments = [];
    for (const student of students) {
      // Each student enrolls in 1-3 courses
      const enrollCount = faker.number.int({ min: 1, max: 3 });
      const selectedCourses = faker.helpers.arrayElements(courses, enrollCount);
      
      for (const course of selectedCourses) {
        // Create payment if course is not free
        let payment = null;
        if (course.price > 0) {
          payment = await paymentRepository.save({
            userId: student.id,
            user: student,
            amount: course.discountPrice || course.price,
            currency: 'USD',
            status: PaymentStatus.COMPLETED,
            method: faker.helpers.arrayElement(Object.values(PaymentMethod)),
            transactionId: faker.string.uuid(),
            metadata: {
              courseIds: [course.id],
              subtotal: course.price,
              discountAmount: course.discountPrice ? course.price - course.discountPrice : 0,
              tax: 0,
              total: course.discountPrice || course.price,
              platformFee: (course.discountPrice || course.price) * (course.platformCommission / 100),
              instructorRevenue: (course.discountPrice || course.price) * (1 - course.platformCommission / 100),
            },
            completedAt: faker.date.past(),
          });
        }

        const enrollment = await enrollmentRepository.save({
          studentId: student.id,
          student: student,
          courseId: course.id,
          course: course,
          paymentId: payment?.id,
          payment: payment,
          status: faker.helpers.arrayElement([EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED]),
          progress: faker.number.float({ min: 0, max: 100, fractionDigits: 2 }),
          enrolledAt: faker.date.past(),
        });
        enrollments.push(enrollment);

        // Update course enrollment count
        course.enrollmentCount += 1;
        await courseRepository.save(course);
      }
    }

    // Create Lesson Progress
    console.log('Creating lesson progress...');
    for (const enrollment of enrollments.slice(0, 50)) { // Create progress for first 50 enrollments
      const courseLessons = allLessons.filter(l => l.courseId === enrollment.courseId);
      const progressCount = faker.number.int({ min: 1, max: Math.min(courseLessons.length, 5) });
      const selectedLessons = faker.helpers.arrayElements(courseLessons, progressCount);
      
      for (const lesson of selectedLessons) {
        const status = faker.helpers.arrayElement(Object.values(ProgressStatus));
        await lessonProgressRepository.save({
          userId: enrollment.studentId,
          user: enrollment.student,
          lessonId: lesson.id,
          lesson: lesson,
          enrollmentId: enrollment.id,
          enrollment: enrollment,
          status: status,
          progressPercentage: status === ProgressStatus.COMPLETED ? 100 : faker.number.float({ min: 10, max: 90, fractionDigits: 2 }),
          watchTime: faker.number.int({ min: 60, max: lesson.duration * 60 }),
          lastWatchedPosition: faker.number.int({ min: 0, max: lesson.duration * 60 }),
          viewCount: faker.number.int({ min: 1, max: 5 }),
          completedAt: status === ProgressStatus.COMPLETED ? faker.date.past() : null,
        });
      }
    }

    // Create Reviews
    console.log('Creating reviews...');
    for (const enrollment of enrollments.filter(e => e.progress > 50)) { // Only students with >50% progress can review
      if (faker.datatype.boolean()) { // 50% chance of leaving a review
        const rating = faker.number.int({ min: 3, max: 5 });
        await reviewRepository.save({
          userId: enrollment.studentId,
          user: enrollment.student,
          courseId: enrollment.courseId,
          course: enrollment.course,
          enrollmentId: enrollment.id,
          enrollment: enrollment,
          rating: rating,
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraph(),
          status: ReviewStatus.APPROVED,
          helpfulCount: faker.number.int({ min: 0, max: 50 }),
          detailedRatings: {
            contentQuality: faker.number.int({ min: 3, max: 5 }),
            instructorQuality: faker.number.int({ min: 3, max: 5 }),
            valueForMoney: faker.number.int({ min: 3, max: 5 }),
            courseStructure: faker.number.int({ min: 3, max: 5 }),
            practicalValue: faker.number.int({ min: 3, max: 5 }),
          },
          courseCompletionPercentage: enrollment.progress,
          isVerifiedPurchase: true,
          approvedAt: faker.date.past(),
        });
      }
    }

    // Create Discussions
    console.log('Creating discussions...');
    const discussions = [];
    for (const course of courses.slice(0, 10)) { // Create discussions for first 10 courses
      const discussionCount = faker.number.int({ min: 3, max: 10 });
      
      for (let i = 0; i < discussionCount; i++) {
        const author = faker.helpers.arrayElement([...students, course.instructor]);
        const discussion = await discussionRepository.save({
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraphs(2),
          authorId: author.id,
          author: author,
          courseId: course.id,
          course: course,
          type: faker.helpers.arrayElement(Object.values(DiscussionType)),
          status: DiscussionStatus.OPEN,
          isPinned: faker.datatype.boolean() && faker.datatype.boolean(), // Low chance of being pinned
          viewCount: faker.number.int({ min: 10, max: 500 }),
          replyCount: 0,
          likeCount: faker.number.int({ min: 0, max: 50 }),
          tags: faker.helpers.arrayElements(['help', 'question', 'discussion', 'resource', 'announcement'], 2),
        });
        discussions.push(discussion);
      }
    }

    // Create Discussion Replies
    console.log('Creating discussion replies...');
    for (const discussion of discussions) {
      const replyCount = faker.number.int({ min: 0, max: 10 });
      
      for (let i = 0; i < replyCount; i++) {
        const author = faker.helpers.arrayElement([...students, discussion.course.instructor]);
        await discussionReplyRepository.save({
          content: faker.lorem.paragraph(),
          discussionId: discussion.id,
          discussion: discussion,
          authorId: author.id,
          author: author,
          isInstructorReply: author.id === discussion.course.instructorId,
          likeCount: faker.number.int({ min: 0, max: 20 }),
        });
      }
      
      // Update discussion reply count
      discussion.replyCount = replyCount;
      discussion.lastReplyAt = replyCount > 0 ? faker.date.recent() : null;
      await discussionRepository.save(discussion);
    }

    // Create Certificates for completed enrollments
    console.log('Creating certificates...');
    for (const enrollment of enrollments.filter(e => e.status === EnrollmentStatus.COMPLETED)) {
      const certificateNumber = `CERT-${Date.now()}-${faker.string.alphanumeric(6).toUpperCase()}`;
      await certificateRepository.save({
        certificateNumber: certificateNumber,
        userId: enrollment.studentId,
        user: enrollment.student,
        courseId: enrollment.courseId,
        course: enrollment.course,
        enrollmentId: enrollment.id,
        enrollment: enrollment,
        status: CertificateStatus.ISSUED,
        certificateUrl: `https://omnilearn.com/certificates/${certificateNumber}`,
        pdfUrl: faker.image.url(),
        metadata: {
          studentName: enrollment.student.fullName,
          courseName: enrollment.course.title,
          instructorName: enrollment.course.instructor.fullName,
          completionDate: enrollment.completedAt || new Date(),
          grade: faker.number.int({ min: 70, max: 100 }),
          totalHours: Math.round(enrollment.course.duration / 60),
        },
        verificationUrl: `https://omnilearn.com/verify/${certificateNumber}`,
        issuedAt: enrollment.completedAt || new Date(),
      });

      // Update enrollment with certificate
      enrollment.certificateUrl = `https://omnilearn.com/certificates/${certificateNumber}`;
      enrollment.certificateIssuedAt = new Date();
      await enrollmentRepository.save(enrollment);
    }

    // Create Notifications
    console.log('Creating notifications...');
    for (const student of students.slice(0, 10)) { // Create notifications for first 10 students
      const notificationCount = faker.number.int({ min: 2, max: 8 });
      
      for (let i = 0; i < notificationCount; i++) {
        const type = faker.helpers.arrayElement(Object.values(NotificationType));
        await notificationRepository.save({
          userId: student.id,
          user: student,
          type: type,
          title: faker.lorem.sentence(),
          message: faker.lorem.paragraph(),
          priority: faker.helpers.arrayElement(Object.values(NotificationPriority)),
          channels: ['in_app'],
          metadata: {
            courseId: faker.helpers.arrayElement(courses).id,
          },
          isRead: faker.datatype.boolean(),
          readAt: faker.datatype.boolean() ? faker.date.recent() : null,
        });
      }
    }

    // Create Vouchers
    console.log('Creating vouchers...');
    const voucherData = [
      {
        code: 'WELCOME20',
        name: 'Welcome Discount',
        description: 'Get 20% off your first course',
        type: VoucherType.PERCENTAGE,
        value: 20,
        scope: VoucherScope.ALL_COURSES,
        minimumPurchaseAmount: 50,
        usageLimit: 1000,
        usageLimitPerUser: 1,
      },
      {
        code: 'SUMMER50',
        name: 'Summer Sale',
        description: '50% off selected courses',
        type: VoucherType.PERCENTAGE,
        value: 50,
        scope: VoucherScope.SPECIFIC_CATEGORIES,
        applicableCategoryIds: [categories[0].id, categories[1].id],
        maximumDiscountAmount: 100,
        usageLimit: 500,
        usageLimitPerUser: 3,
      },
      {
        code: 'STUDENT10',
        name: 'Student Discount',
        description: '$10 off any course',
        type: VoucherType.FIXED_AMOUNT,
        value: 10,
        scope: VoucherScope.ALL_COURSES,
        minimumPurchaseAmount: 30,
        usageLimit: 2000,
        usageLimitPerUser: 5,
      },
    ];

    for (const voucherInfo of voucherData) {
      await voucherRepository.save({
        ...voucherInfo,
        status: VoucherStatus.ACTIVE,
        validFrom: faker.date.recent(),
        validUntil: faker.date.future(),
        createdById: admin.id,
        createdBy: admin,
        usedCount: faker.number.int({ min: 0, max: 100 }),
        isPublic: true,
        requiresAuth: true,
      });
    }

    console.log('Seeding completed successfully!');
    console.log(`Created:
      - ${students.length + instructors.length + 1} users
      - ${categories.length + subCategories.length} categories
      - ${courses.length} courses
      - ${allLessons.length} lessons
      - ${allQuizzes.length} quizzes
      - ${enrollments.length} enrollments
      - ${discussions.length} discussions
      - ${voucherData.length} vouchers
    `);

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await dataSource.destroy();
  }
};

// Run the seed script
seedDatabase().catch(console.error);