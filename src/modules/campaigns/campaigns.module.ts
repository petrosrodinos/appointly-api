import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { RatingsModule } from '../ratings/ratings.module';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { CreditsUsageModule } from '../credits-usage/credits-usage.module';
import { CampaignBackgroundModule } from '@/background/campaigns/campaign.module';
import { CampaignsModule as CampaignsServiceSharedModule } from '@/shared/services/campaigns/campaigns.module';
@Module({
  imports: [RatingsModule, AiServiceModule, StripeIntegrationModule, CreditsUsageModule, CampaignBackgroundModule, CampaignsServiceSharedModule],
  controllers: [CampaignsController],
  providers: [CampaignsService, PrismaService],
  exports: [CampaignsService],
})
export class CampaignsModule { }
