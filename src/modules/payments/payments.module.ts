import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';

@Module({
  imports: [PrismaModule, StripeIntegrationModule],
  controllers: [PaymentsController],
  providers: [PaymentsService,],
})
export class PaymentsModule { }
