import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CustomerQueryType } from './dto/customer-query.schema';
import { Customer, CustomerAnalytics, CustomerListResponse } from './interfaces/customer.interface';
import { DateTime } from 'luxon';
import { BookingStatuses } from '../bookings/interfaces/booking.interface';
import { Account, AccountType } from 'generated/prisma';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createCustomerDto: CreateCustomerDto): Promise<Customer> {

    const { tag, ...accountData } = createCustomerDto;

    try {

      let user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: createCustomerDto.email },
            { phone: createCustomerDto.phone },
          ],
        },
        include: {
          accounts: {
            where: {
              account_type: AccountType.CUSTOMER,
              client_customer:
              {
                provider_uuid: account_uuid
              }
            },
          },
        }
      });

      if (user && user.accounts.length > 0) {

        throw new ConflictException('Customer already exists');

      }

      if (user) {
        user = await this.prisma.user.update({
          where: { uuid: user.uuid },
          data: {
            accounts: {
              create: { ...accountData, account_type: AccountType.CUSTOMER, phone_country_code: accountData.phone_country_code, client_customer: { create: { provider_uuid: account_uuid, tag: tag } } }
            }
          },
          include: {
            accounts: {
              where: {
                client_customer:
                {
                  provider_uuid: account_uuid
                }
              },
            }
          }
        });
      }

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: accountData.email,
            phone: accountData.phone,
            password: '',
            accounts: {
              create: {
                ...accountData,
                account_type: AccountType.CUSTOMER,
                phone_country_code: accountData.phone_country_code,
                client_customer: {
                  create: {
                    provider_uuid: account_uuid,
                    tag: tag,
                  },
                },
              }
            }
          },
          include: { accounts: { where: { client_customer: { provider_uuid: account_uuid } } } }
        });
      }


      const clientCustomer = this.prisma.customer.findFirst({
        where: {
          client_uuid: user?.accounts?.[0]?.uuid,
          provider_uuid: account_uuid,
        },
        include: {
          client: true,
        },
      });

      return clientCustomer;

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
      } else if (['total_amount', 'total_bookings'].includes(order_by)) {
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
                    client_bookings: {
                      where: {
                        status: BookingStatuses.COMPLETED,
                      },
                    },
                  },
                },
                client_bookings: {
                  where: {
                    status: BookingStatuses.COMPLETED,
                  },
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
        total_bookings: customer.client?._count?.client_bookings || 0,
        total_amount: customer.client?.client_bookings?.reduce((sum, booking) => sum + booking.price, 0) || 0,
      }));

      if (order_by === 'total_amount' && order_direction) {
        customersWithTotalAmount.sort((a, b) => {
          const aAmount = a.total_amount || 0;
          const bAmount = b.total_amount || 0;
          return order_direction === 'asc' ? aAmount - bAmount : bAmount - aAmount;
        });
      }

      if (order_by === 'total_bookings' && order_direction) {
        customersWithTotalAmount.sort((a, b) => {
          const aCount = a.total_bookings || 0;
          const bCount = b.total_bookings || 0;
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


  async searchCustomers(account_uuid: string, query: CustomerQueryType): Promise<Customer[]> {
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
      } else {
        orderBy = { client: { [order_by]: order_direction } };
      }

      const customers = await this.prisma.customer.findMany({
        where,
        include: {
          client: true
        },
        skip,
        take: limit,
        orderBy,
      })

      return customers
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

  async findOne(uuid: string, account_uuid: string) {
    try {
      const customer = await this.prisma.customer.findUnique({
        where: { uuid, provider_uuid: account_uuid },
        include: {
          client: {
            include: {
              client_bookings: {
                where: {
                  provider_uuid: account_uuid,
                },
                include: { service: true },
                orderBy: { created_at: 'desc' },
              },
            },
          },
        },
      });

      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      const bookings = customer.client.client_bookings;

      const total_bookings = bookings.length;
      const completed_bookings = bookings.filter(b => b.status === BookingStatuses.COMPLETED);
      const total_amount = completed_bookings.reduce((sum, b) => sum + (b.price ?? 0), 0);
      const cancelled_bookings = bookings.filter(b => b.status === BookingStatuses.CANCELLED);
      const no_show_bookings = bookings.filter(b => b.status === BookingStatuses.NO_SHOW);

      const last_visit = completed_bookings[0]?.created_at ?? null;
      const first_visit = completed_bookings[completed_bookings.length - 1]?.created_at ?? null;

      const cancellation_rate =
        total_bookings > 0 ? (cancelled_bookings.length / total_bookings) * 100 : 0;

      const no_show_rate =
        total_bookings > 0 ? (no_show_bookings.length / total_bookings) * 100 : 0;

      const average_spend =
        completed_bookings?.length > 0 ? total_amount / completed_bookings?.length : 0;

      // Count favorite services
      const service_counts: Record<string, number> = {};
      bookings.forEach(b => {
        if (b.service) {
          service_counts[b.service.name] = (service_counts[b.service.name] ?? 0) + 1;
        }
      });
      const favorite_services = Object.entries(service_counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);

      return {
        ...customer,
        total_bookings,
        total_amount,
        average_spend,
        first_visit,
        last_visit,
        cancellation_rate,
        no_show_rate,
        favorite_services,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException(error.message);
    }
  }


  async update(uuid: string, account_uuid: string, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    try {
      const existingCustomer = await this.prisma.customer.findUnique({
        where: { uuid, provider_uuid: account_uuid },
      });

      if (!existingCustomer) {
        throw new NotFoundException('Customer not found');
      }

      const { tag, ...accountData } = updateCustomerDto;

      const updatedCustomer = await this.prisma.customer.update({
        where: { uuid },
        data: {
          ...(tag !== undefined ? { tag } : {}),
          client: {
            update: accountData,
          },
        }
      });

      return updatedCustomer;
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

      await this.prisma.account.delete({
        where: { uuid: existingCustomer.client_uuid },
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
