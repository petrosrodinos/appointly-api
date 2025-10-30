import { AiIntegrationService } from '@/integrations/ai/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CampaignsUtils } from '../utils/campaigns.utils';
import { GenerateCampaignContentQueryType } from '@/modules/campaigns/dto/campaign-query.schema';
import { MessageChannel } from 'generated/prisma';
import { CampaignEmailSchema } from '../schemas/campaign-schema';
@Injectable()
export class AiCampaignsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateCampaignContent(query: GenerateCampaignContentQueryType) {

        try {

            if (query.channel === MessageChannel.EMAIL) {

                const systemPrompt = CampaignsUtils.buildEmailCampaignPrompt();

                const response = await this.aiService.generateTextWithSchema({
                    prompt: JSON.stringify(query),
                    system: systemPrompt,
                    schema: CampaignEmailSchema,
                    output: 'json',
                });

                return response;

            }

            if (query.channel === MessageChannel.SMS) {

                const systemPrompt = CampaignsUtils.buildSmsCampaignPrompt();

                const response = await this.aiService.generateText({
                    prompt: JSON.stringify(query),
                    system: systemPrompt,
                });

                return response;

            }


        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }


}