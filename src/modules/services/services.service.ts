import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { Service, PaginatedServicesResponse } from './entities/service.entity';
import { ServicesQueryType } from './dto/services-query.schema';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createServiceDto: CreateServiceDto): Promise<Service> {
    if (!account_uuid) {
      throw new Error('Account UUID is required');
    }

    const service = await this.prisma.service.create({
      data: {
        name: createServiceDto.name,
        description: createServiceDto.description,
        price: createServiceDto.price,
        slots: createServiceDto.slots,
        location_types: createServiceDto.location_types,
        payment_types: createServiceDto.payment_types,
        visible: createServiceDto.visible ?? true,
        account: {
          connect: {
            uuid: account_uuid,
          },
        },
      },
    });

    return service;
  }

  async findAll(query: ServicesQueryType): Promise<PaginatedServicesResponse> {
    const where: any = {};

    if (query.account_uuid) {
      where.account_uuid = query.account_uuid;
    }

    if (query.name) {
      where.name = { contains: query.name, mode: 'insensitive' };
    }

    if (query.description) {
      where.description = { contains: query.description, mode: 'insensitive' };
    }

    if (query.price !== undefined) {
      where.price = query.price;
    }

    if (query.slots !== undefined) {
      where.slots = query.slots;
    }

    if (query.location_types && query.location_types.length > 0) {
      where.location_types = { hasSome: query.location_types };
    }

    if (query.payment_types && query.payment_types.length > 0) {
      where.payment_types = { hasSome: query.payment_types };
    }

    if (query.visible !== undefined) {
      where.visible = query.visible;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
    const orderByField = query.order_by ? query.order_by : 'created_at';

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      this.prisma.service.findMany({
        where,
        orderBy: { [orderByField]: orderBy },
        skip,
        take: limit,
      }),
      this.prisma.service.count({ where }),
    ]);

    const total_pages = Math.ceil(total / limit);
    const has_next = page < total_pages;
    const has_prev = page > 1;

    return {
      data: services,
      pagination: {
        page,
        limit,
        total,
        total_pages,
        has_next,
        has_prev,
      },
    };
  }

  async findOne(uuid: string): Promise<Service> {
    const service = await this.prisma.service.findUnique({
      where: { uuid },
      include: {
        account: true,
      },
    });

    if (!service) {
      throw new NotFoundException(`Service with UUID ${uuid} not found`);
    }

    return service;
  }


  async update(uuid: string, account_uuid: string, updateServiceDto: UpdateServiceDto): Promise<Service> {
    const existingService = await this.prisma.service.findUnique({
      where: { uuid, account_uuid },
    });

    if (!existingService) {
      throw new NotFoundException(`Service with UUID ${uuid} not found`);
    }


    const updatedService = await this.prisma.service.update({
      where: { uuid, account_uuid },
      data: updateServiceDto,
    });

    return updatedService;
  }

  async remove(uuid: string, account_uuid: string): Promise<void> {
    const existingService = await this.prisma.service.findUnique({
      where: { uuid, account_uuid },
    });

    if (!existingService) {
      throw new NotFoundException(`Service with UUID ${uuid} not found`);
    }

    await this.prisma.service.delete({
      where: { uuid },
    });
  }

  async toggleVisibility(uuid: string, account_uuid: string): Promise<Service> {
    const service = await this.prisma.service.findUnique({
      where: { uuid, account_uuid },
    });

    if (!service) {
      throw new NotFoundException(`Service with UUID ${uuid} not found`);
    }

    const updatedService = await this.prisma.service.update({
      where: { uuid, account_uuid },
      data: { visible: !service.visible },
    });

    return updatedService;
  }
}
