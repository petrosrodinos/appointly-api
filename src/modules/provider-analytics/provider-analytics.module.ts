import { Module } from '@nestjs/common';
import { ProviderAnalyticsService } from './provider-analytics.service';
import { ProviderAnalyticsController } from './provider-analytics.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
@Module({
  imports: [PrismaModule, AiServiceModule],
  controllers: [ProviderAnalyticsController],
  providers: [ProviderAnalyticsService],
  exports: [ProviderAnalyticsService],
})
export class ProviderAnalyticsModule { }
