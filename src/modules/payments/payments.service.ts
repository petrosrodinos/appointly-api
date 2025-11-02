import { BadRequestException, Injectable } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { PaymentQueryType } from './dto/payment-query.dto';
import { PaginatedPaymentsResponse } from './entities/payment.entity';
import { StripePaymentsService } from '@/integrations/stripe/services/stripe-payments.service';
import { PaymentStatus } from 'generated/prisma';

@Injectable()
export class PaymentsService {

  constructor(private readonly prisma: PrismaService, private readonly stripePaymentsService: StripePaymentsService) { }

  create(createPaymentDto: CreatePaymentDto, account_uuid: string) {
    try {
      return this.prisma.payment.create({
        data: {
          provider_uuid: account_uuid,
          booking_uuid: createPaymentDto.booking_uuid,
          client_uuid: createPaymentDto.client_uuid,
          amount: createPaymentDto.amount,
          status: createPaymentDto.status,
          metadata: createPaymentDto.metadata,
          currency: 'usd',
        },
      });
    } catch (error) {
      throw new BadRequestException('Failed to create payment');
    }
  }

  async findAll(account_uuid: string, query: PaymentQueryType): Promise<PaginatedPaymentsResponse> {
    try {
      const { booking_uuid, client_uuid, status, payment_context, search, date_from, date_to, page = 1, limit = 10, order_by = 'created_at', order_direction = 'desc' } = query;

      const where: any = {
        provider_uuid: account_uuid,
      };

      if (booking_uuid) {
        where.booking_uuid = booking_uuid;
      }

      if (client_uuid) {
        where.client_uuid = client_uuid;
      }

      if (status) {
        where.status = status;
      }

      if (payment_context) {
        where.payment_context = payment_context;
      }

      if (search) {
        where.OR = [
          { booking_uuid: { contains: search, mode: 'insensitive' } },
          { client_uuid: { contains: search, mode: 'insensitive' } },
          { service_uuid: { contains: search, mode: 'insensitive' } },
          { client: { last_name: { contains: search, mode: 'insensitive' } } },
          { client: { email: { contains: search, mode: 'insensitive' } } },
          { client: { phone: { contains: search, mode: 'insensitive' } } },
          { booking: { service: { name: { contains: search, mode: 'insensitive' } } } },
        ];
      }

      if (date_from) {
        where.created_at = { gte: new Date(date_from) };
      }

      if (date_to) {
        where.created_at = { lte: new Date(date_to) };
      }

      const [data, total] = await Promise.all([
        this.prisma.payment.findMany({
          where,
          orderBy: {
            [order_by]: order_direction,
          },
          skip: (page - 1) * limit,
          take: limit,
          include: {
            booking: {
              include: {
                service: true,
              },
            },
            client: {
              include: {
                client_customers: {
                  where: {
                    provider_uuid: account_uuid,
                  },
                }
              },
            }
          },
        }),
        this.prisma.payment.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          total_pages,
          has_next,
          has_prev,
        },
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch payments');
    }
  }

  async refundPayment(uuid: string, account_uuid: string) {

    try {

      const payment = await this.prisma.payment.findUnique({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
      });

      return this.stripePaymentsService.refundPayment(payment.stripe_charge_id);

    } catch (error) {
      throw new BadRequestException('Failed to refund payment');
    }
  }



  async getPaymentIntent(payment_intent_id: string, account_uuid: string) {
    try {

      return await this.stripePaymentsService.getPaymentIntent(payment_intent_id);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async getSession(session_id: string) {
    try {
      return await this.stripePaymentsService.getSession(session_id);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getCharge(charge_id: string, account_uuid: string) {
    try {

      const account = await this.prisma.account.findUnique({
        where: {
          uuid: account_uuid,
        },
      });

      if (!account || !account.stripe_account_id) {
        throw new BadRequestException('Account or Stripe account not found');
      }

      return await this.stripePaymentsService.getCharge(charge_id);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  findOne(uuid: string, account_uuid: string) {
    return this.prisma.payment.findUnique({
      where: {
        uuid,
        provider_uuid: account_uuid,
      },
    });
  }

  update(uuid: string, account_uuid: string, updatePaymentDto: UpdatePaymentDto) {
    return this.prisma.payment.update({
      where: {
        uuid,
        provider_uuid: account_uuid,
      },
      data: updatePaymentDto,
    });
  }

  remove(uuid: string, account_uuid: string) {
    return this.prisma.payment.delete({
      where: {
        uuid,
        provider_uuid: account_uuid,
      },
    });
  }
}
