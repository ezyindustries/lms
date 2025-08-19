import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Unique,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from '../../courses/entities/course.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';

export enum CertificateStatus {
  ISSUED = 'issued',
  REVOKED = 'revoked',
  EXPIRED = 'expired',
}

@Entity('certificates')
@Unique(['userId', 'courseId'])
@Index(['certificateNumber'])
@Index(['userId'])
@Index(['courseId'])
@Index(['status'])
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  certificateNumber: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.certificates)
  user: User;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.certificates)
  course: Course;

  @Column()
  enrollmentId: string;

  @ManyToOne(() => Enrollment)
  enrollment: Enrollment;

  @Column({
    type: 'enum',
    enum: CertificateStatus,
    default: CertificateStatus.ISSUED,
  })
  status: CertificateStatus;

  @Column()
  certificateUrl: string;

  @Column({ nullable: true })
  pdfUrl?: string;

  @Column({ nullable: true })
  imageUrl?: string;

  @Column({ type: 'simple-json' })
  metadata: {
    studentName: string;
    courseName: string;
    instructorName: string;
    completionDate: Date;
    grade?: number;
    totalHours?: number;
    skills?: string[];
  };

  @Column({ nullable: true })
  templateId?: string;

  @Column({ nullable: true })
  verificationUrl?: string;

  @Column({ nullable: true })
  qrCodeUrl?: string;

  @Column()
  issuedAt: Date;

  @Column({ nullable: true })
  expiresAt?: Date;

  @Column({ nullable: true })
  revokedAt?: Date;

  @Column({ nullable: true })
  revokedReason?: string;

  @Column({ nullable: true })
  blockchainHash?: string;

  @Column({ nullable: true })
  blockchainNetwork?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}