import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { StripeProductsService } from '@/integrations/stripe/services/stripe-products.service';
import { StripeConfig } from '@/integrations/stripe/stripe.config';

@Module({
  imports: [PrismaModule, DocumentsModule],
  controllers: [ServicesController],
  providers: [ServicesService, StripeProductsService, StripeConfig],
  exports: [ServicesService],
})
export class ServicesModule { }
