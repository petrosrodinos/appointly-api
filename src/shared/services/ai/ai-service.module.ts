import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AiIntegrationModule } from '@/integrations/ai/ai.module';
import { Module } from '@nestjs/common';
import { AiChatService } from './services/chat.service';
import { AiFaqService } from './services/faq.service';
import { PineconeModule } from '@/integrations/storage/pinecone/pinecone.module';
import { ProviderAnalyticsService } from './services/provider-analytics.service';
import { AiRatingsService } from './services/ratings.service';
import { AiCampaignsService } from './services/campaigns.service';
@Module({
    imports: [AiIntegrationModule, PrismaModule, PineconeModule],
    providers: [AiChatService, AiFaqService, ProviderAnalyticsService, AiRatingsService, AiCampaignsService],
    exports: [AiChatService, AiFaqService, ProviderAnalyticsService, AiRatingsService, AiCampaignsService],
})
export class AiServiceModule { }