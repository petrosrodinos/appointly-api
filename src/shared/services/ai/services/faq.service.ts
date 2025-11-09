import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FaqUtils } from '../utils/faq.utils';
import { FaqSchema } from '../schemas/faq-schema';

@Injectable()
export class AiFaqService {

    constructor(
        private readonly aiService: AiIntegrationService,
    ) { }

    async generateFaqs(text: string) {

        try {

            const systemPrompt = FaqUtils.buildFaqPrompt();

            const response = await this.aiService.generateTextWithSchema({
                prompt: text,
                system: systemPrompt,
                schema: FaqSchema,
                output: 'json',
            });

            return response.response || [];

        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

}