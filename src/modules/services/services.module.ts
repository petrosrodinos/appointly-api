import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { StripeConfig } from '@/integrations/stripe/stripe.config';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';

@Module({
  imports: [PrismaModule, DocumentsModule, StripeIntegrationModule],
  controllers: [ServicesController],
  providers: [ServicesService, StripeConfig],
  exports: [ServicesService],
})
export class ServicesModule { }
