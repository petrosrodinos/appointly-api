import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { EmailServiceModule } from '@/shared/services/email/email-service.module';
import { SmsServiceModule } from '@/shared/services/sms/sms-service.module';

@Module({
  imports: [EmailServiceModule, ConfigModule, StripeIntegrationModule, SmsServiceModule],
  controllers: [BookingsController],
  providers: [BookingsService, PrismaService],
  exports: [BookingsService],
})
export class BookingsModule { }
