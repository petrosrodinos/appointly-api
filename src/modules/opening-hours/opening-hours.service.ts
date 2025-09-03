import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { OpeningHour } from './entities/opening-hour.entity';
import * as _ from 'lodash';

@Injectable()
export class OpeningHoursService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createOpeningHourDto: CreateOpeningHourDto): Promise<OpeningHour> {
    try {

      const existingOpeningHour = await this.prisma.openingHour.findFirst({
        where: {
          account_uuid: account_uuid,
          day: createOpeningHourDto.day,
          service_uuid: createOpeningHourDto.service_uuid || null,
          open_time: createOpeningHourDto.open_time,
          close_time: createOpeningHourDto.close_time,
        },
      });

      if (existingOpeningHour) {
        throw new ConflictException('Opening hour for this day and service already exists');
      }


      const openingHour = await this.prisma.openingHour.create({
        data: {
          account_uuid: account_uuid,
          day: createOpeningHourDto.day,
          open_time: createOpeningHourDto.open_time,
          close_time: createOpeningHourDto.close_time,
          enabled: createOpeningHourDto.enabled ?? true,
          slots: createOpeningHourDto.slots,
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


  async findByAccount(account_uuid: string): Promise<Record<string, OpeningHour[]>> {
    try {
      const openingHours = await this.prisma.openingHour.findMany({
        where: { account_uuid },
        orderBy: [
          { day: 'asc' },
          { open_time: 'asc' },
        ],
      });

      const groupedOpeningHours = _.groupBy(openingHours, 'day');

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
        where: { uuid, account_uuid },
      });

      if (!existingOpeningHour) {
        throw new NotFoundException(`Opening hour with UUID ${uuid} not found`);
      }

      // if (updateOpeningHourDto.day || updateOpeningHourDto.service_uuid) {
      //   const conflictingOpeningHour = await this.prisma.openingHour.findFirst({
      //     where: {
      //       account_uuid: existingOpeningHour.account_uuid,
      //       day: updateOpeningHourDto.day || existingOpeningHour.day,
      //       service_uuid: updateOpeningHourDto.service_uuid !== undefined
      //         ? updateOpeningHourDto.service_uuid
      //         : existingOpeningHour.service_uuid,
      //       uuid: { not: uuid },
      //     },
      //   });

      //   if (conflictingOpeningHour) {
      //     throw new ConflictException('Opening hour for this day and service already exists');
      //   }
      // }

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

  async remove(uuid: string, account_uuid: string): Promise<void> {
    try {
      const existingOpeningHour = await this.prisma.openingHour.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingOpeningHour) {
        throw new NotFoundException(`Opening hour with UUID ${uuid} not found`);
      }

      await this.prisma.openingHour.delete({
        where: { uuid },
      });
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
