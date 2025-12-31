import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { CreateClosurePeriodDto } from './dto/create-closure-period.dto';
import { UpdateClosurePeriodDto } from './dto/update-closure-period.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { ClosurePeriodQueryType } from './dto/closure-period-query.schema';

@Injectable()
export class ClosurePeriodService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createClosurePeriodDto: CreateClosurePeriodDto) {

    try {

      let finalAccountUuid = account_uuid;

      if (createClosurePeriodDto.account_uuid) {
        finalAccountUuid = createClosurePeriodDto.account_uuid;
      }

      if (createClosurePeriodDto.account_uuid && createClosurePeriodDto.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: createClosurePeriodDto.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to create a closure period for this account');
        }
      }

      return await this.prisma.closurePeriod.create({
        data: {
          account_uuid: finalAccountUuid,
          service_uuid: createClosurePeriodDto.service_uuid,
          date_from: createClosurePeriodDto.date_from,
          date_to: createClosurePeriodDto.date_to,
          time_from: createClosurePeriodDto.time_from,
          time_to: createClosurePeriodDto.time_to,
          description: createClosurePeriodDto.description,
          enabled: createClosurePeriodDto.enabled,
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

      if (query.account_uuid) {
        where.account_uuid = query.account_uuid;
      }

      if (query.description) {
        where.description = {
          contains: query.description,
          mode: 'insensitive',
        };
      }

      if (query.enabled) {
        where.enabled = query.enabled;
      }

      const orderBy: any = {};

      orderBy.date_from = query.order_direction || 'desc';

      if (query.periods === 'active') {
        where.date_from = {
          lte: new Date().toISOString(),
        };
        where.date_to = {
          gte: new Date().toISOString(),
        };
      }

      if (query.periods === 'upcoming') {
        where.date_from = {
          gt: new Date().toISOString(),
        };
      }

      if (query.periods === 'ended') {
        where.date_to = {
          lt: new Date().toISOString(),
        };
      }

      return await this.prisma.closurePeriod.findMany({
        where,
        orderBy,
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

      let finalAccountUuid = account_uuid;

      if (updateClosurePeriodDto.account_uuid) {
        finalAccountUuid = updateClosurePeriodDto.account_uuid;
      }

      const existingClosurePeriod = await this.prisma.closurePeriod.findUnique({
        where: { uuid, account_uuid: finalAccountUuid },
      });

      if (!existingClosurePeriod) {
        throw new NotFoundException('Closure Period not found');
      }

      if (existingClosurePeriod.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: existingClosurePeriod.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to update this closure period');
        }
      }


      return await this.prisma.closurePeriod.update({
        where: { uuid, account_uuid: finalAccountUuid },
        data: {
          service_uuid: updateClosurePeriodDto.service_uuid,
          date_from: updateClosurePeriodDto.date_from,
          date_to: updateClosurePeriodDto.date_to,
          time_from: updateClosurePeriodDto.time_from,
          time_to: updateClosurePeriodDto.time_to,
          description: updateClosurePeriodDto.description,
          enabled: updateClosurePeriodDto.enabled,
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
        where: { uuid },
      });

      if (!existingClosurePeriod) {
        throw new NotFoundException('ClosurePeriod not found');
      }

      if (existingClosurePeriod.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: existingClosurePeriod.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to delete this closure period');
        }
      }

      await this.prisma.closurePeriod.delete({
        where: { uuid },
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
