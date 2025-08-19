import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, UserStatus } from '../src/modules/users/entities/user.entity';
import { Course, CourseLevel, CourseStatus } from '../src/modules/courses/entities/course.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'omnilearn',
    password: process.env.DB_PASSWORD || 'omnilearn_password',
    database: process.env.DB_DATABASE || 'omnilearn_db',
    entities: [__dirname + '/../src/**/*.entity{.ts,.js}'],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Database connected');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const adminUser = dataSource.getRepository(User).create({
    email: 'admin@omnilearn.com',
    password: adminPassword,
    firstName: 'Admin',
    lastName: 'User',
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
    emailVerified: true,
  });
  await dataSource.getRepository(User).save(adminUser);
  console.log('Admin user created');

  // Create instructor user
  const instructorPassword = await bcrypt.hash('Instructor@123', 10);
  const instructorUser = dataSource.getRepository(User).create({
    email: 'instructor@omnilearn.com',
    password: instructorPassword,
    firstName: 'John',
    lastName: 'Instructor',
    role: UserRole.INSTRUCTOR,
    status: UserStatus.ACTIVE,
    emailVerified: true,
  });
  await dataSource.getRepository(User).save(instructorUser);
  console.log('Instructor user created');

  // Create student user
  const studentPassword = await bcrypt.hash('Student@123', 10);
  const studentUser = dataSource.getRepository(User).create({
    email: 'student@omnilearn.com',
    password: studentPassword,
    firstName: 'Jane',
    lastName: 'Student',
    role: UserRole.STUDENT,
    status: UserStatus.ACTIVE,
    emailVerified: true,
  });
  await dataSource.getRepository(User).save(studentUser);
  console.log('Student user created');

  // Create sample courses
  const courses = [
    {
      title: 'Introduction to NestJS',
      description: 'Learn the fundamentals of building scalable server-side applications with NestJS',
      shortDescription: 'Master NestJS framework from scratch',
      category: 'Programming',
      level: CourseLevel.BEGINNER,
      price: 49.99,
      duration: 600,
      status: CourseStatus.PUBLISHED,
      instructorId: instructorUser.id,
      tags: ['nestjs', 'nodejs', 'typescript'],
      learningOutcomes: [
        'Understand NestJS architecture',
        'Build RESTful APIs',
        'Implement authentication and authorization',
      ],
      requirements: ['Basic JavaScript knowledge', 'Understanding of Node.js'],
    },
    {
      title: 'Advanced TypeScript Patterns',
      description: 'Deep dive into advanced TypeScript patterns and best practices',
      shortDescription: 'Master advanced TypeScript techniques',
      category: 'Programming',
      level: CourseLevel.ADVANCED,
      price: 79.99,
      duration: 900,
      status: CourseStatus.PUBLISHED,
      instructorId: instructorUser.id,
      tags: ['typescript', 'programming', 'advanced'],
      learningOutcomes: [
        'Master TypeScript generics',
        'Implement advanced design patterns',
        'Build type-safe applications',
      ],
      requirements: ['Intermediate TypeScript knowledge', 'OOP concepts'],
    },
  ];

  for (const courseData of courses) {
    const course = dataSource.getRepository(Course).create(courseData);
    await dataSource.getRepository(Course).save(course);
    console.log(`Course created: ${course.title}`);
  }

  await dataSource.destroy();
  console.log('Seeding completed successfully');
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});