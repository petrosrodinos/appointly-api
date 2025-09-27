import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CustomerQueryType } from './dto/customer-query.schema';
import { Customer, CustomerListResponse } from './interfaces/customer.interface';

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
