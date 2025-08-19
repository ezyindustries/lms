import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from '../../courses/entities/course.entity';

export enum VoucherType {
  PERCENTAGE = 'percentage',
  FIXED_AMOUNT = 'fixed_amount',
  FREE_COURSE = 'free_course',
}

export enum VoucherStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
  DEPLETED = 'depleted',
}

export enum VoucherScope {
  ALL_COURSES = 'all_courses',
  SPECIFIC_COURSES = 'specific_courses',
  SPECIFIC_CATEGORIES = 'specific_categories',
  SPECIFIC_INSTRUCTORS = 'specific_instructors',
}

@Entity('vouchers')
@Index(['code'])
@Index(['status'])
@Index(['validFrom', 'validUntil'])
export class Voucher {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'enum',
    enum: VoucherType,
  })
  type: VoucherType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: number; // Percentage (0-100) or fixed amount

  @Column({
    type: 'enum',
    enum: VoucherStatus,
    default: VoucherStatus.ACTIVE,
  })
  status: VoucherStatus;

  @Column({
    type: 'enum',
    enum: VoucherScope,
    default: VoucherScope.ALL_COURSES,
  })
  scope: VoucherScope;

  @Column({ type: 'simple-array', nullable: true })
  applicableCourseIds?: string[];

  @Column({ type: 'simple-array', nullable: true })
  applicableCategoryIds?: string[];

  @Column({ type: 'simple-array', nullable: true })
  applicableInstructorIds?: string[];

  @Column({ nullable: true })
  minimumPurchaseAmount?: number;

  @Column({ nullable: true })
  maximumDiscountAmount?: number; // For percentage discounts

  @Column({ default: 1 })
  usageLimit: number;

  @Column({ default: 0 })
  usedCount: number;

  @Column({ default: 1 })
  usageLimitPerUser: number;

  @Column()
  validFrom: Date;

  @Column()
  validUntil: Date;

  @Column({ nullable: true })
  createdById?: string;

  @ManyToOne(() => User, { nullable: true })
  createdBy?: User;

  @Column({ type: 'simple-json', nullable: true })
  usageHistory?: {
    userId: string;
    usedAt: Date;
    orderAmount: number;
    discountAmount: number;
    paymentId: string;
  }[];

  @Column({ type: 'simple-json', nullable: true })
  metadata?: {
    campaign?: string;
    source?: string;
    partner?: string;
    [key: string]: any;
  };

  @Column({ default: false })
  isStackable: boolean; // Can be combined with other vouchers

  @Column({ default: false })
  isPublic: boolean; // Visible to all users

  @Column({ default: true })
  requiresAuth: boolean; // Requires user to be logged in

  @Column({ type: 'simple-array', nullable: true })
  allowedUserIds?: string[]; // Specific users who can use this voucher

  @Column({ type: 'simple-array', nullable: true })
  excludedUserIds?: string[]; // Users who cannot use this voucher

  @Column({ nullable: true })
  terms?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}