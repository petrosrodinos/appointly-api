import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { NotificationsServiceModule } from '@/shared/services/notifications/notifications.module';
import { CouponsModule } from '../coupons/coupons.module';
@Module({
  imports: [ConfigModule, StripeIntegrationModule, NotificationsServiceModule, CouponsModule],
  controllers: [BookingsController],
  providers: [BookingsService, PrismaService],
  exports: [BookingsService],
})
export class BookingsModule { }
