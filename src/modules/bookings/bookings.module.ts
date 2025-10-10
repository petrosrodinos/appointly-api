import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { MailIntegrationModule } from '@/integrations/notifications/mail/mail.module';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';

@Module({
  imports: [MailIntegrationModule, ConfigModule, StripeIntegrationModule],
  controllers: [BookingsController],
  providers: [BookingsService, PrismaService],
  exports: [BookingsService],
})
export class BookingsModule { }
