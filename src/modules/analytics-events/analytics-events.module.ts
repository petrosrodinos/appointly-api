import { Module } from '@nestjs/common';
import { AnalyticsEventsService } from './analytics-events.service';
import { AnalyticsEventsController } from './analytics-events.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';

@Module({
  controllers: [AnalyticsEventsController],
  providers: [AnalyticsEventsService, PrismaService],
  exports: [AnalyticsEventsService],
})
export class AnalyticsEventsModule { }
