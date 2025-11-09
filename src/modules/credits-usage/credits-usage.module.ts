import { Module } from '@nestjs/common';
import { CreditsUsageService } from './credits-usage.service';
import { CreditsUsageController } from './credits-usage.controller';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';

@Module({
  imports: [PrismaModule, StripeIntegrationModule],
  controllers: [CreditsUsageController],
  providers: [CreditsUsageService],
  exports: [CreditsUsageService],
})
export class CreditsUsageModule { }
