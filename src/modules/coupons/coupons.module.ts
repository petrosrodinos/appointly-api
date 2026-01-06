import { Module } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { CouponsController } from './coupons.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';

@Module({
  imports: [PrismaModule, StripeIntegrationModule],
  controllers: [CouponsController],
  providers: [CouponsService],
  exports: [CouponsService],
})
export class CouponsModule { }
