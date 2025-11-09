import { Module } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { RatingsController } from './ratings.controller';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { CreditsUsageModule } from '@/modules/credits-usage/credits-usage.module';

@Module({
  imports: [AiServiceModule, PrismaModule, CreditsUsageModule],
  controllers: [RatingsController],
  providers: [RatingsService],
  exports: [RatingsService],
})
export class RatingsModule { }
