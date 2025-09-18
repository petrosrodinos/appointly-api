import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { Service, PaginatedServicesResponse } from './entities/service.entity';
import { ServicesQueryType } from './dto/services-query.schema';
import { DocumentsService } from '../documents/documents.service';
import { UploadImageResponse } from '@/integrations/storage/gcs/gcs.interfaces';
import { StripeService } from '../stripe/stripe.service';
import { StripeProductsService } from '@/integrations/stripe/services/stripe-products.service';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly stripeProductsService: StripeProductsService
  ) { }

  async create(account_uuid: string, createServiceDto: CreateServiceDto): Promise<Service> {
    try {

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
      });

      const stripeProduct = await this.stripeProductsService.createProduct(account.stripe_account_id, account_uuid, createServiceDto);

      const stripePrice = await this.stripeProductsService.createPrice(account.stripe_account_id, stripeProduct.id, account_uuid, createServiceDto);

      const service = await this.prisma.service.create({
        data: {
          name: createServiceDto.name,
          description: createServiceDto.description,
          price: createServiceDto.price,
          slots: createServiceDto.slots,
          duration: createServiceDto.duration,
          location_types: createServiceDto.location_types,
          payment_types: createServiceDto.payment_types,
          visible: createServiceDto.visible ?? true,
          stripe_product_id: stripeProduct.id,
          stripe_price_id: stripePrice.id,
          account: {
            connect: {
              uuid: account_uuid,
            },
          },
        },
      });


      return service;
    } catch (error) {
      throw new BadRequestException('Failed to create service');
    }
  }

  async findAll(query: ServicesQueryType): Promise<PaginatedServicesResponse> {
    try {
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
          include: {
            images: true,
          },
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
    } catch (error) {
      throw new BadRequestException('Failed to fetch services');
    }
  }

  async findOne(uuid: string): Promise<Service> {
    try {
      const service = await this.prisma.service.findUnique({
        where: { uuid },
        include: {
          images: true,
          account: {
            include: {
              logo: true,
            },
          },
        },
      });

      if (!service) {
        throw new NotFoundException(`Service not found`);
      }

      return service;
    } catch (error) {
      throw new BadRequestException('Failed to fetch service');
    }
  }


  async update(uuid: string, account_uuid: string, updateServiceDto: UpdateServiceDto): Promise<Service> {
    try {
      const existingService = await this.prisma.service.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingService) {
        throw new NotFoundException(`Service not found`);
      }

      const updateData = updateServiceDto;

      const updatedService = await this.prisma.service.update({
        where: { uuid, account_uuid },
        data: updateData,
        include: {
          images: true,
        },
      });

      return updatedService;
    } catch (error) {
      throw new BadRequestException(`Failed to update service: ${error.message}`);
    }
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

  async uploadImages(service_uuid: string, account_uuid: string, files: Express.Multer.File[]): Promise<UploadImageResponse[]> {
    try {
      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid, account_uuid },
        include: { images: true },
      });

      if (!service) {
        throw new NotFoundException(`Service not found`);
      }

      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      const validFiles = files.filter(file => file && file.buffer && file.originalname);
      if (validFiles.length === 0) {
        throw new BadRequestException('No valid files provided');
      }

      const imageData = await this.documentsService.createMultiple({
        files: validFiles,
        account_uuid,
        service_uuid,
      });

      return imageData;
    } catch (error) {
      throw new BadRequestException(`Failed to upload images: ${error.message}`);
    }
  }

  async deleteImage(account_uuid: string, uuid: string): Promise<void> {
    await this.documentsService.remove(uuid, account_uuid);
  }
}
