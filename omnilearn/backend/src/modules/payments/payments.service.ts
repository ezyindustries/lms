import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { PaymentFilterDto } from './dto/payment-filter.dto';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { CoursesService } from '../courses/courses.service';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private enrollmentsService: EnrollmentsService,
    private coursesService: CoursesService,
    private dataSource: DataSource,
  ) {}

  async create(
    createPaymentDto: CreatePaymentDto,
    userId: string,
  ): Promise<Payment> {
    const { courseIds, amount, currency, method, discountCode } =
      createPaymentDto;

    // Validate courses exist and calculate total
    let totalAmount = 0;
    for (const courseId of courseIds) {
      const course = await this.coursesService.findOne(courseId);
      totalAmount += Number(course.discountPrice || course.price);
    }

    // Apply discount if provided (simplified logic)
    let discountAmount = 0;
    if (discountCode) {
      // In a real app, you would validate the discount code
      discountAmount = totalAmount * 0.2; // 20% discount
      totalAmount -= discountAmount;
    }

    // Validate amount matches
    if (Math.abs(totalAmount - amount) > 0.01) {
      throw new BadRequestException('Invalid payment amount');
    }

    const payment = this.paymentRepository.create({
      userId,
      amount,
      currency,
      method,
      metadata: {
        courseIds,
        discountCode,
        discountAmount,
      },
    });

    return this.paymentRepository.save(payment);
  }

  async processPayment(
    paymentId: string,
    processPaymentDto: ProcessPaymentDto,
  ): Promise<Payment> {
    const payment = await this.findOne(paymentId);

    if (payment.status !== PaymentStatus.PENDING) {
      throw new ConflictException('Payment already processed');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Update payment status
      payment.transactionId = processPaymentDto.transactionId;
      payment.gatewayResponse = processPaymentDto.gatewayResponse;
      payment.status = PaymentStatus.COMPLETED;
      payment.completedAt = new Date();

      const updatedPayment = await queryRunner.manager.save(payment);

      // Create enrollments for each course
      const courseIds = payment.metadata?.courseIds || [];
      for (const courseId of courseIds) {
        await this.enrollmentsService.create(
          { courseId, paymentId: payment.id },
          payment.userId,
        );
      }

      await queryRunner.commitTransaction();
      return updatedPayment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      
      // Update payment as failed
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = error instanceof Error ? error.message : 'Unknown error';
      await this.paymentRepository.save(payment);
      
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    filterDto: PaymentFilterDto,
  ): Promise<PaginatedResult<Payment>> {
    const { page, limit, skip, userId, status, method, startDate, endDate } =
      filterDto;

    const queryBuilder = this.paymentRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.user', 'user');

    if (userId) {
      queryBuilder.andWhere('payment.userId = :userId', { userId });
    }

    if (status) {
      queryBuilder.andWhere('payment.status = :status', { status });
    }

    if (method) {
      queryBuilder.andWhere('payment.method = :method', { method });
    }

    if (startDate) {
      queryBuilder.andWhere('payment.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('payment.createdAt <= :endDate', { endDate });
    }

    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('payment.createdAt', 'DESC')
      .getManyAndCount();

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['user', 'enrollments'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    return payment;
  }

  async getUserPayments(
    userId: string,
    filterDto: PaymentFilterDto,
  ): Promise<PaginatedResult<Payment>> {
    const filterWithUser: PaymentFilterDto = Object.assign(
      Object.create(Object.getPrototypeOf(filterDto)),
      filterDto,
      { userId }
    );
    return this.findAll(filterWithUser);
  }

  async cancelPayment(
    paymentId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<Payment> {
    const payment = await this.findOne(paymentId);

    // Check permissions
    if (userRole !== UserRole.ADMIN && payment.userId !== userId) {
      throw new BadRequestException(
        'You do not have permission to cancel this payment',
      );
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new ConflictException('Can only cancel pending payments');
    }

    payment.status = PaymentStatus.CANCELLED;
    return this.paymentRepository.save(payment);
  }

  async refundPayment(
    paymentId: string,
    reason: string,
    userRole: UserRole,
  ): Promise<Payment> {
    if (userRole !== UserRole.ADMIN) {
      throw new BadRequestException('Only admins can process refunds');
    }

    const payment = await this.findOne(paymentId);

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new ConflictException('Can only refund completed payments');
    }

    payment.status = PaymentStatus.REFUNDED;
    payment.refundReason = reason;
    payment.refundedAt = new Date();

    // In a real app, you would also:
    // 1. Process refund with payment gateway
    // 2. Cancel related enrollments
    // 3. Update course enrollment counts

    return this.paymentRepository.save(payment);
  }

  async getPaymentStats(userId?: string): Promise<any> {
    const queryBuilder = this.paymentRepository.createQueryBuilder('payment');

    if (userId) {
      queryBuilder.where('payment.userId = :userId', { userId });
    }

    const stats = await queryBuilder
      .select('payment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(payment.amount)', 'totalAmount')
      .groupBy('payment.status')
      .getRawMany();

    return stats;
  }
}