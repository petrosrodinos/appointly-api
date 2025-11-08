import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { NotificationsServiceModule } from '@/shared/services/notifications/notifications.module';
@Module({
  imports: [ConfigModule, StripeIntegrationModule, NotificationsServiceModule],
  controllers: [BookingsController],
  providers: [BookingsService, PrismaService],
  exports: [BookingsService],
})
export class BookingsModule { }
