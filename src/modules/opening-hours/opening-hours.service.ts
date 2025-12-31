import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { OpeningHour } from './entities/opening-hour.entity';
import * as _ from 'lodash';
import { groupBy } from 'lodash';
import { OpeningHourQueryType } from './dto/opening-hour-query.schema';

@Injectable()
export class OpeningHoursService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createOpeningHourDto: CreateOpeningHourDto): Promise<OpeningHour> {

    try {

      let finalAccountUuid = account_uuid;

      if (createOpeningHourDto.account_uuid) {
        finalAccountUuid = createOpeningHourDto.account_uuid;
      }

      const existingOpeningHour = await this.prisma.openingHour.findFirst({
        where: {
          account_uuid: finalAccountUuid,
          day: createOpeningHourDto.day,
          service_uuid: createOpeningHourDto.service_uuid || null,
          open_time: createOpeningHourDto.open_time,
          close_time: createOpeningHourDto.close_time,
        },
      });

      if (existingOpeningHour) {
        throw new ConflictException('Opening hour for this day and service already exists');
      }

      if (createOpeningHourDto.account_uuid && createOpeningHourDto.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: createOpeningHourDto.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to create opening hour for this account');
        }
      }

      const openingHour = await this.prisma.openingHour.create({
        data: {
          account_uuid: finalAccountUuid,
          day: createOpeningHourDto.day,
          open_time: createOpeningHourDto.open_time,
          close_time: createOpeningHourDto.close_time,
          enabled: createOpeningHourDto.enabled ?? true,
          service_uuid: createOpeningHourDto.service_uuid,
        },
      });

      return openingHour;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to create opening hour: ${error.message}`);
    }
  }


  async findGrouped(account_uuid: string, query: OpeningHourQueryType): Promise<Record<string, OpeningHour[]>> {

    try {

      if (query.account_uuid) {
        account_uuid = query.account_uuid;
      }

      const openingHours = await this.prisma.openingHour.findMany({
        where: { account_uuid },
        orderBy: [
          { day: 'asc' },
          { open_time: 'asc' },
        ],
      });

      const groupedOpeningHours = groupBy(openingHours, 'day');

      if (Object.keys(groupedOpeningHours).length === 0) {
        return null;
      }

      return groupedOpeningHours;
    } catch (error) {
      throw new Error(`Failed to fetch opening hours for account: ${error.message}`);
    }
  }

  async findOne(uuid: string): Promise<OpeningHour> {
    try {
      const openingHour = await this.prisma.openingHour.findUnique({
        where: { uuid },
      });

      if (!openingHour) {
        throw new NotFoundException(`Opening hour with UUID ${uuid} not found`);
      }

      return openingHour;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch opening hour: ${error.message}`);
    }
  }

  async update(uuid: string, account_uuid: string, updateOpeningHourDto: UpdateOpeningHourDto): Promise<OpeningHour> {

    try {

      const existingOpeningHour = await this.prisma.openingHour.findUnique({
        where: { uuid },
      });

      if (!existingOpeningHour) {
        throw new NotFoundException(`Opening hour with UUID ${uuid} not found`);
      }

      if (existingOpeningHour.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: existingOpeningHour.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to update this opening hour');
        }
      }

      const updatedOpeningHour = await this.prisma.openingHour.update({
        where: { uuid },
        data: updateOpeningHourDto,
      });

      return updatedOpeningHour;

    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to update opening hour: ${error.message}`);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<any> {

    try {

      const existingOpeningHour = await this.prisma.openingHour.findUnique({
        where: { uuid },
      });

      if (!existingOpeningHour) {
        throw new NotFoundException(`Opening hour with UUID ${uuid} not found`);
      }

      if (existingOpeningHour.account_uuid !== account_uuid) {
        const providerEmployee = await this.prisma.providerEmployee.findFirst({
          where: {
            provider_uuid: account_uuid,
            employee_uuid: existingOpeningHour.account_uuid,
          },
        });

        if (!providerEmployee) {
          throw new UnauthorizedException('You are not authorized to delete this opening hour');
        }
      }

      await this.prisma.openingHour.delete({
        where: { uuid },
      });

      return { message: 'Opening hour deleted successfully' };

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete opening hour: ${error.message}`);
    }
  }

  async removeByAccount(account_uuid: string): Promise<void> {
    try {
      await this.prisma.openingHour.deleteMany({
        where: { account_uuid },
      });
    } catch (error) {
      throw new Error(`Failed to delete opening hours for account: ${error.message}`);
    }
  }

}
