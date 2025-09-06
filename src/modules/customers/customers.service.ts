import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CustomerQueryType } from './dto/customer-query.schema';
import { CustomerResponse, CustomerListResponse } from './interfaces/customer.interface';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createCustomerDto: CreateCustomerDto): Promise<CustomerResponse> {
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
      const { page, limit, client_uuid, search } = query;
      const skip = (page - 1) * limit;

      const where: any = {};

      if (account_uuid) {
        where.provider_uuid = account_uuid;
      }

      if (client_uuid) {
        where.client_uuid = client_uuid;
      }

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

      const [customers, total] = await Promise.all([
        this.prisma.customer.findMany({
          where,
          include: {
            client: true,
          },
          skip,
          take: limit,
          orderBy: { created_at: 'desc' },
        }),
        this.prisma.customer.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: customers,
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

  async findOne(uuid: string, account_uuid: string): Promise<CustomerResponse> {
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


  async getAllCustomers(): Promise<CustomerResponse[]> {
    try {

      const customers = await this.prisma.customer.findMany();

      return customers;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
