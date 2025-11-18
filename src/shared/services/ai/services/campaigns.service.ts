import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CampaignsUtils } from '../utils/campaigns.utils';
import { GenerateCampaignContentQueryType } from '@/modules/campaigns/dto/campaign-query.schema';
import { MessageChannel } from 'generated/prisma';
import { CampaignEmailSchema, CampaignSmsSchema } from '../schemas/campaign-schema';
@Injectable()
export class AiCampaignsService {

    constructor(private readonly aiService: AiIntegrationService) { }

    async generateCampaignContent(query: GenerateCampaignContentQueryType) {

        try {

            let systemPrompt = '';
            let schema = null;

            if (query.channel === MessageChannel.EMAIL) {

                systemPrompt = CampaignsUtils.buildEmailCampaignPrompt();
                schema = CampaignEmailSchema;

            }

            if (query.channel === MessageChannel.SMS) {

                systemPrompt = CampaignsUtils.buildSmsCampaignPrompt();
                schema = CampaignSmsSchema;

            }

            if (query.channel === MessageChannel.CALL) {
                systemPrompt = CampaignsUtils.buildCallCampaignPrompt();
                schema = CampaignSmsSchema;
             }

            const response = await this.aiService.generateTextWithSchema({
                prompt: JSON.stringify(query),
                system: systemPrompt,
                schema: schema,
                output: 'json',
            });

            return {
                ...response,
                response: response.response[0],
            }


        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }


}