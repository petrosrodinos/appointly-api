import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CustomerQueryType } from './dto/customer-query.schema';
import { Customer, CustomerAnalytics, CustomerListResponse } from './interfaces/customer.interface';
import { DateTime } from 'luxon';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createCustomerDto: CreateCustomerDto): Promise<Customer> {
    try {

      if (account_uuid === createCustomerDto.client_uuid) {
        throw new BadRequestException('You cannot add yourself as a customer');
      }

      const existingCustomer = await this.prisma.customer.findFirst({
        where: {
          provider_uuid: account_uuid,
          client_uuid: createCustomerDto.client_uuid,
        },
      });

      if (existingCustomer) {
        throw new ConflictException('Customer relationship already exists');
      }

      const customer = await this.prisma.customer.create({
        data: {
          provider_uuid: account_uuid,
          client_uuid: createCustomerDto.client_uuid,
        }
      });

      return customer;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async findAll(account_uuid: string, query: CustomerQueryType): Promise<CustomerListResponse> {
    try {
      const { page, limit, search, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      const where: any = {
        provider_uuid: account_uuid,
      };

      if (search) {
        where.OR = [
          {
            client: {
              OR: [
                { first_name: { contains: search, mode: 'insensitive' } },
                { last_name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        ];
      }

      let orderBy: any;

      if (!order_by || !order_direction) {
        orderBy = { created_at: 'desc' };
      } else if (order_by === 'created_at') {
        orderBy = { created_at: order_direction };
      } else if (['total_amount', 'bookings_count'].includes(order_by)) {
        orderBy = { created_at: 'desc' };
      } else {
        orderBy = { client: { [order_by]: order_direction } };
      }

      const [customers, total] = await Promise.all([
        this.prisma.customer.findMany({
          where,
          include: {
            client: {
              include: {
                _count: {
                  select: {
                    client_bookings: true,
                  },
                },
                client_bookings: {
                  select: {
                    price: true,
                  },
                },
              },
            },
          },
          skip,
          take: limit,
          orderBy,
        }),
        this.prisma.customer.count({ where }),
      ]);

      const customersWithTotalAmount = customers.map(customer => ({
        ...customer,
        bookings_count: customer.client?._count?.client_bookings || 0,
        total_amount: customer.client?.client_bookings?.reduce((sum, booking) => sum + booking.price, 0) || 0,
      }));

      if (order_by === 'total_amount' && order_direction) {
        customersWithTotalAmount.sort((a, b) => {
          const aAmount = a.total_amount || 0;
          const bAmount = b.total_amount || 0;
          return order_direction === 'asc' ? aAmount - bAmount : bAmount - aAmount;
        });
      }

      if (order_by === 'bookings_count' && order_direction) {
        customersWithTotalAmount.sort((a, b) => {
          const aCount = a.bookings_count || 0;
          const bCount = b.bookings_count || 0;
          return order_direction === 'asc' ? aCount - bCount : bCount - aCount;
        });
      }

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: customersWithTotalAmount,
        pagination: {
          total,
          page,
          limit,
          total_pages,
          has_next,
          has_prev,
        }
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getAnalytics(provider_uuid: string): Promise<CustomerAnalytics> {
    const now = DateTime.now();
    const month_start = now.startOf('month').toJSDate();
    const week_start = now.startOf('week').toJSDate();
    const churn_threshold = now.minus({ months: 3 }).toJSDate();

    const [
      total_customers,
      new_customers_this_month,
      new_customers_this_week,
      booking_counts,
      churned_customers,
    ] = await Promise.all([
      // 1. Total customers
      this.prisma.customer.count({
        where: { provider_uuid },
      }),

      // 2. New customers this month
      this.prisma.customer.count({
        where: {
          provider_uuid,
          created_at: { gte: month_start },
        },
      }),

      // 3. New customers this week
      this.prisma.customer.count({
        where: {
          provider_uuid,
          created_at: { gte: week_start },
        },
      }),

      // 4. Booking counts per client
      this.prisma.booking.groupBy({
        by: ['client_uuid'],
        where: {
          provider_uuid,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
        },
        _count: { _all: true },
      }),

      // 5. Churned customers (no bookings in last 3 months)
      this.prisma.customer.count({
        where: {
          provider_uuid,
          client: {
            client_bookings: {
              none: { created_at: { gte: churn_threshold }, provider_uuid },
            },
          },
        },
      }),
    ]);

    // Process repeat vs one-time customers
    const repeat_customers = booking_counts.filter(b => b._count._all > 1).length;
    const one_time_customers = booking_counts.filter(b => b._count._all === 1).length;

    // Percentages
    const repeat_percentage =
      total_customers > 0 ? (repeat_customers / total_customers) * 100 : 0;
    const one_time_percentage =
      total_customers > 0 ? (one_time_customers / total_customers) * 100 : 0;
    const churned_percentage =
      total_customers > 0 ? (churned_customers / total_customers) * 100 : 0;

    // Retention rate = repeat / total (percentage)
    const retention_rate = total_customers > 0 ? (repeat_customers / total_customers) * 100 : 0;

    return {
      total_customers,
      new_customers: {
        this_month: new_customers_this_month,
        this_week: new_customers_this_week,
      },
      repeat_customers: {
        count: repeat_customers,
        percentage: repeat_percentage,
      },
      one_time_customers: {
        count: one_time_customers,
        percentage: one_time_percentage,
      },
      churned_customers: {
        count: churned_customers,
        percentage: churned_percentage,
      },
      retention_rate,
    };
  }

  async findOne(uuid: string, account_uuid: string): Promise<Customer> {
    try {
      const customer = await this.prisma.customer.findUnique({
        where: { uuid, provider_uuid: account_uuid },
        include: {
          client: true,
        }
      });

      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      return customer;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }


  async remove(uuid: string, account_uuid: string): Promise<{ message: string }> {
    try {
      const existingCustomer = await this.prisma.customer.findUnique({
        where: { uuid, provider_uuid: account_uuid },
      });

      if (!existingCustomer) {
        throw new NotFoundException('Customer not found');
      }

      await this.prisma.customer.delete({
        where: { uuid },
      });

      return { message: 'Customer deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }


  async getAllCustomers(): Promise<Customer[]> {
    try {

      const customers = await this.prisma.customer.findMany();

      return customers;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
