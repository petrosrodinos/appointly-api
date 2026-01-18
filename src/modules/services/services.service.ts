import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { Service, PaginatedServicesResponse } from './entities/service.entity';
import { ServicesQueryType } from './dto/services-query.schema';
import { DocumentsService } from '../documents/documents.service';
import { StripeProductsService } from '@/integrations/stripe/services/stripe-products.service';
import { BookingStatus, DocumentType, PaymentType } from 'generated/prisma';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly stripeProductsService: StripeProductsService,

  ) { }

  async create(account_uuid: string, createServiceDto: CreateServiceDto): Promise<Service> {
    try {

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: {
          stripe_account_id: true,
        },
      });

      if (!account.stripe_account_id && createServiceDto.payment_types.includes(PaymentType.ONLINE_PAYMENT)) {
        throw new BadRequestException('Stripe account not found, please connect your Stripe account to create a service with online payment');
      }

      const service = await this.prisma.service.create({
        data: {
          name: createServiceDto.name,
          description: createServiceDto.description,
          price: createServiceDto.price,
          slots: createServiceDto.slots,
          duration: createServiceDto.duration,
          location_types: createServiceDto.location_types,
          payment_types: createServiceDto.payment_types,
          duration_unit: createServiceDto.duration_unit,
          max_booking_date: createServiceDto.max_booking_date,
          require_confirmation: createServiceDto.require_confirmation,
          allow_employee_selection: createServiceDto.allow_employee_selection,
          visible: createServiceDto.visible ?? true,
          account: {
            connect: {
              uuid: account_uuid,
            },
          },
        },
      });

      if (createServiceDto.payment_types.includes(PaymentType.ONLINE_PAYMENT)) {

        const { product, price } = await this.stripeProductsService.createProductAndPrice({
          service,
        });

        await this.prisma.service.update({
          where: { uuid: service.uuid },
          data: {
            stripe_product_id: product.id,
            stripe_price_id: price.id,
          },
        });
      }

      return service;
    } catch (error) {
      console.log(error);
      throw new BadRequestException('Failed to create service');
    }
  }


  async findAll(account_uuid: string, query: ServicesQueryType): Promise<PaginatedServicesResponse> {
    try {
      const where: any = {};

      where.account_uuid = account_uuid;

      if (query.name) {
        where.name = { contains: query.name, mode: 'insensitive' };
      }

      if (query.description) {
        where.description = { contains: query.description, mode: 'insensitive' };
      }

      if (query.price !== undefined) {
        where.price = query.price;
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
          employees_services: {
            where: {
              employee: {
                active: true,
              },
            },
            include: {
              employee: {
                include: {
                  employee: {
                    include: {
                      logo: true,
                    },
                  },
                },
              },
            },
          },
          service_coupons: true,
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


  async update(uuid: string, account_uuid: string, updateServiceDto: UpdateServiceDto) {

    try {
      const existingService = await this.prisma.service.findUnique({
        where: { uuid, account_uuid },
        include: {
          account: {
            select: {
              stripe_account_id: true,
            },
          },
        },
      });

      if (!existingService) {
        throw new NotFoundException(`Service not found`);
      }

      if (updateServiceDto.payment_types.includes(PaymentType.ONLINE_PAYMENT) && !existingService.account.stripe_account_id) {
        throw new BadRequestException('Stripe account not found, please connect your Stripe account to update a service with online payment');
      }

      const { visible, ...updateServiceData } = updateServiceDto;

      const [updatedService] = await Promise.allSettled([
        this.prisma.service.update({
          where: { uuid, account_uuid },
          data: updateServiceData
        }),
        this.stripeProductsService.updateProduct(existingService?.stripe_product_id,
          undefined,
          {
            name: updateServiceDto.name,
            description: updateServiceDto.description,
          }),
      ]);


      if (updateServiceDto.price && updateServiceDto.price != existingService.price) {

        const newPriceId = await this.stripeProductsService.changePrice(
          {
            product_id: existingService.stripe_product_id,
            price_id: existingService.stripe_price_id,
            price: updateServiceDto.price,
            service: existingService,
          }
        );

        await this.prisma.service.update({
          where: { uuid, account_uuid },
          data: {
            stripe_price_id: newPriceId,
          },
        });
      }


      if (updateServiceDto.payment_types.includes(PaymentType.ONLINE_PAYMENT) && !existingService.stripe_product_id) {
        const { product, price } = await this.stripeProductsService.createProductAndPrice({
          service: existingService,
        });

        await this.prisma.service.update({
          where: { uuid, account_uuid },
          data: {
            stripe_product_id: product.id,
            stripe_price_id: price.id,
          },
        });
      }

      if ((visible !== undefined || visible !== null) && visible != existingService.visible) {
        await this.toggleVisibility(uuid, account_uuid);
      }

      if (updatedService.status === 'fulfilled') {
        return updatedService.value;
      } else {
        throw new BadRequestException('Failed to update service');
      }

    } catch (error) {
      throw new BadRequestException(`Failed to update service: ${error.message}`);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<void> {

    try {
      const existingService = await this.prisma.service.findUnique({
        where: { uuid, account_uuid },
        include: {
          _count: {
            select: {
              bookings: {
                where: {
                  status: {
                    in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
                  },
                },
              },
            }
          }
        },
      });

      if (!existingService) {
        throw new NotFoundException(`Service with UUID ${uuid} not found`);
      }

      if (existingService?._count?.bookings > 0) {
        throw new BadRequestException(`Cannot delete service with pending bookings`);
      }


      if (existingService.stripe_product_id && existingService.stripe_price_id) {
        try {
          await this.stripeProductsService.toggleProductAndPrice(
            {
              product_id: existingService.stripe_product_id,
              price_id: existingService.stripe_price_id,
              active: false,
            }
          );
        } catch (error) {
        }
      }

      await this.documentsService.removeAllByService(uuid, account_uuid);

      await this.prisma.service.delete({
        where: { uuid },
      });

    } catch (error) {
      throw new BadRequestException(`Failed to delete service: ${error.message}`);
    }
  }

  async toggleVisibility(uuid: string, account_uuid: string) {

    try {
      const service = await this.prisma.service.findUnique({
        where: { uuid, account_uuid }
      });

      if (!service) {
        throw new NotFoundException(`Service with UUID ${uuid} not found`);
      }

      await Promise.allSettled([
        this.prisma.service.update({
          where: { uuid, account_uuid },
          data: { visible: !service.visible },
        }),
        this.stripeProductsService.toggleProductAndPrice(
          {
            product_id: service.stripe_product_id,
            price_id: service.stripe_price_id,
            active: !service.visible,
          }
        )
      ]);

      return service;

    } catch (error) {
      throw new BadRequestException(`Failed to toggle visibility: ${error.message}`);
    }
  }



  async uploadImages(service_uuid: string, account_uuid: string, files: Express.Multer.File[]) {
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
        type: DocumentType.SERVICE_IMAGE
      });

      return imageData;
    } catch (error) {
      throw new BadRequestException(`Failed to upload images: ${error.message}`);
    }
  }

  async deleteImage(account_uuid: string, uuid: string): Promise<void> {
    await this.documentsService.remove(uuid, account_uuid);
  }

  async removeAllByAccount(account_uuid: string) {
    try {
      const services = await this.prisma.service.findMany({
        where: { account_uuid },
      });

      await Promise.all(services.map(async (service) => {
        await this.remove(service.uuid, account_uuid);
      }));

      return services;
    } catch (error) {
      throw new BadRequestException('Failed to delete services');
    }
  }
}
