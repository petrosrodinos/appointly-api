import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateClosurePeriodDto } from './dto/create-closure-period.dto';
import { UpdateClosurePeriodDto } from './dto/update-closure-period.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { ClosurePeriodQueryType } from './dto/closure-period-query.schema';

@Injectable()
export class ClosurePeriodService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createClosurePeriodDto: CreateClosurePeriodDto) {
    try {
      return await this.prisma.closurePeriod.create({
        data: {
          account_uuid: account_uuid,
          service_uuid: createClosurePeriodDto.service_uuid,
          date_from: createClosurePeriodDto.date_from,
          date_to: createClosurePeriodDto.date_to,
          time_from: createClosurePeriodDto.time_from,
          time_to: createClosurePeriodDto.time_to,
          description: createClosurePeriodDto.description,
        }
      });
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(account_uuid: string, query: ClosurePeriodQueryType) {
    try {
      const where: any = {};

      where.account_uuid = account_uuid;

      if (query.service_uuid) {
        where.service_uuid = query.service_uuid;
      }

      if (query.date_from) {
        where.date_from = query.date_from;
      }

      if (query.date_to) {
        where.date_to = query.date_to;
      }

      if (query.description) {
        where.description = {
          contains: query.description,
          mode: 'insensitive',
        };
      }

      return await this.prisma.closurePeriod.findMany({
        where,
        orderBy: {
          date_from: 'asc',
        },
      });
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(account_uuid: string, uuid: string) {
    try {
      const closurePeriod = await this.prisma.closurePeriod.findUnique({
        where: { uuid, account_uuid }
      });

      if (!closurePeriod) {
        throw new NotFoundException('ClosurePeriod not found');
      }

      return closurePeriod;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async update(account_uuid: string, uuid: string, updateClosurePeriodDto: UpdateClosurePeriodDto) {
    try {
      const existingClosurePeriod = await this.prisma.closurePeriod.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingClosurePeriod) {
        throw new NotFoundException('Holiday not found');
      }

      return await this.prisma.closurePeriod.update({
        where: { uuid },
        data: {
          service_uuid: updateClosurePeriodDto.service_uuid,
          date_from: updateClosurePeriodDto.date_from,
          date_to: updateClosurePeriodDto.date_to,
          time_from: updateClosurePeriodDto.time_from,
          time_to: updateClosurePeriodDto.time_to,
          description: updateClosurePeriodDto.description,
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(account_uuid: string, uuid: string) {
    try {
      const existingClosurePeriod = await this.prisma.closurePeriod.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingClosurePeriod) {
        throw new NotFoundException('ClosurePeriod not found');
      }

      await this.prisma.closurePeriod.delete({
        where: { uuid, account_uuid },
      });

      return { message: 'ClosurePeriod deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }
}
