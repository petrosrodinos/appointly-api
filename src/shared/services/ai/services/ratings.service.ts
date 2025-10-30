import { AiIntegrationService } from '@/integrations/ai/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { RatingsUtils } from '../utils/ratings.utils';

@Injectable()
export class AiRatingsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateRatingResponse(comment: string): Promise<string> {

        try {

            const systemPrompt = RatingsUtils.buildRatingResponsePrompt();

            const response = await this.aiService.generateText({
                prompt: comment,
                system: systemPrompt,
            });

            return response.response;

        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }


}