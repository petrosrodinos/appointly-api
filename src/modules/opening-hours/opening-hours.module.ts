import { Module } from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { OpeningHoursController } from './opening-hours.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Module({
  controllers: [OpeningHoursController],
  providers: [OpeningHoursService, PrismaService],
  exports: [OpeningHoursService],
})
export class OpeningHoursModule { }
