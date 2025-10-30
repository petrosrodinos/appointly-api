import { AiIntegrationService } from '@/integrations/ai/ai.service';
import { ProviderdAnalytics } from '@/modules/provider-analytics/interfaces/provider-analytics.service';
import { Injectable } from '@nestjs/common';
import { ProviderAnalyticsUtils } from '../utils/provider-analytics.utils';
import { Rating } from 'generated/prisma';

@Injectable()
export class ProviderAnalyticsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateProviderAnalyticsSentiment(analytics: ProviderdAnalytics): Promise<string> {

        const systemPrompt = ProviderAnalyticsUtils.buildProviderAnalyticsSentimentPrompt();

        const response = await this.aiService.generateText({
            prompt: JSON.stringify(analytics),
            system: systemPrompt,
        });

        return response.response;


    }

    async generateProviderRatingsSentiment(ratings: Rating[]): Promise<string> {

        const systemPrompt = ProviderAnalyticsUtils.buildProviderRatingsSentimentPrompt();

        const response = await this.aiService.generateText({
            prompt: JSON.stringify(ratings),
            system: systemPrompt,
        });

        return response.response;
    }

}