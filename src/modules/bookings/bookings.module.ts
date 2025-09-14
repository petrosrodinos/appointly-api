import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { MailIntegrationModule } from '@/integrations/notfications/mail/mail.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [MailIntegrationModule, ConfigModule],
  controllers: [BookingsController],
  providers: [BookingsService, PrismaService,],
  exports: [BookingsService],
})
export class BookingsModule { }
