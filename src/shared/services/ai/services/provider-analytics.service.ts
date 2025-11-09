import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { ProviderdAnalytics } from '@/modules/provider-analytics/interfaces/provider-analytics.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ProviderAnalyticsUtils } from '../utils/provider-analytics.utils';
import { Rating } from 'generated/prisma';

@Injectable()
export class ProviderAnalyticsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateProviderAnalyticsSentiment(analytics: ProviderdAnalytics): Promise<string> {

        try {

            if (analytics?.total_bookings?.all === 0) {
                return null;
            }

            const systemPrompt = ProviderAnalyticsUtils.buildProviderAnalyticsSentimentPrompt();

            const response = await this.aiService.generateText({
                prompt: JSON.stringify(analytics),
                system: systemPrompt,
            });

            return response.response;
        } catch (error) {
            throw new BadRequestException(error.message);
        }


    }

    async generateProviderRatingsSentiment(ratings: Rating[]): Promise<string> {

        try {

            if (ratings.length === 0) {
                return null;
            }

            const systemPrompt = ProviderAnalyticsUtils.buildProviderRatingsSentimentPrompt();

            const response = await this.aiService.generateText({
                prompt: JSON.stringify(ratings),
                system: systemPrompt,
            });

            return response.response;
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async generateLandingRatingsSentiment(ratings: Rating[]): Promise<string> {

        try {

            if (ratings.length === 0) {
                return null;
            }

            const systemPrompt = ProviderAnalyticsUtils.buildProviderLandingRatingsSentimentPrompt();

            const response = await this.aiService.generateText({
                prompt: JSON.stringify(ratings),
                system: systemPrompt,
            });

            return response.response;
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

}