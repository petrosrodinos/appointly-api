import { AiIntegrationService } from '@/integrations/ai/ai.service';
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

            if (query.channel === MessageChannel.EMAIL) {

                const systemPrompt = CampaignsUtils.buildEmailCampaignPrompt();

                const response = await this.aiService.generateTextWithSchema({
                    prompt: JSON.stringify(query),
                    system: systemPrompt,
                    schema: CampaignEmailSchema,
                    output: 'json',
                });

                return {
                    ...response,
                    response: response.response[0],
                }

            }

            if (query.channel === MessageChannel.SMS) {

                const systemPrompt = CampaignsUtils.buildSmsCampaignPrompt();

                const response = await this.aiService.generateTextWithSchema({
                    prompt: JSON.stringify(query),
                    system: systemPrompt,
                    schema: CampaignSmsSchema,
                    output: 'json',
                });

                return {
                    ...response,
                    response: response.response[0],
                }

            }


        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }


}