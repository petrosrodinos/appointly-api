import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { RatingsUtils } from '../utils/ratings.utils';
import { AIGenerateTextResponse } from '@/integrations/ai/interfaces/ai.interface';

@Injectable()
export class AiRatingsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateRatingResponse(comment: string): Promise<AIGenerateTextResponse> {

        try {

            const systemPrompt = RatingsUtils.buildRatingResponsePrompt();

            const response = await this.aiService.generateText({
                prompt: comment,
                system: systemPrompt,
            });

            return response;

        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }


}