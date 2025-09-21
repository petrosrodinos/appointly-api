import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { StripeModule } from '../stripe/stripe.module';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';

@Module({
  imports: [StripeModule, PrismaModule],
  controllers: [PaymentsController],
  providers: [PaymentsService,],
})
export class PaymentsModule { }
