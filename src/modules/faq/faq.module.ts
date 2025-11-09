import { Module } from '@nestjs/common';
import { FaqService } from './faq.service';
import { FaqController } from './faq.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
import { CreditsUsageModule } from '@/modules/credits-usage/credits-usage.module';

@Module({
  imports: [PrismaModule, AiServiceModule, CreditsUsageModule],
  controllers: [FaqController],
  providers: [FaqService],
})
export class FaqModule { }
