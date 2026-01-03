import { Injectable, Logger } from "@nestjs/common";
import { CallsService } from "@/integrations/notifications/twillio/services/calls.service";
import { CacheService } from "../../cache/cache.service";
import { VoicesService } from "@/integrations/elevenlabs/services/voices.service";
import * as pLimit from "p-limit";
import { CampaignMessageData, SendBulkCampaignMessagesDto } from "../../campaigns/interfaces/campaign-message.interfaces";
import { CampaignsService } from "../../campaigns/services/campaigns.service";
import { v4 as uuidv4 } from 'uuid';
import { ApiUrls } from "@/shared/config/app-urls";
import { CampaignMessageUtils } from "../../campaigns/utils/campaign-message.utils";

@Injectable()
export class CampaignMessageCallService {

    private readonly logger = new Logger(CampaignMessageCallService.name);

    constructor(
        private readonly callsService: CallsService,
        private readonly elevenlabsService: VoicesService,
        private readonly cacheService: CacheService,
        private readonly campaignsService: CampaignsService,
    ) { }


    async sendCampaignMessage(
        campaignMessageData: CampaignMessageData,
        config: {
            unique_content?: boolean,
        } = {
                unique_content: false,
            },
    ): Promise<void> {
        try {

            const { content, voice_id, recipient, campaign_uuid } = campaignMessageData;

            let token = '';

            if (config.unique_content) {

                const textToSpeech = await this.elevenlabsService.textToSpeech(content, voice_id);

                token = uuidv4();

                await this.cacheService.set(token, textToSpeech, 10 * 60 * 1000);

            } else {

                token = campaign_uuid;

                const cachedTextToSpeech = await this.cacheService.get(token);

                if (!cachedTextToSpeech) {

                    const textToSpeech = await this.elevenlabsService.textToSpeech(content, voice_id);

                    await this.cacheService.set(token, textToSpeech, 10 * 60 * 1000);
                }

            }

            await this.callsService.makeCall({
                to: `${recipient.phone}`,
                url: ApiUrls.voices_audio_url(token),
                statusCallback: ApiUrls.campaign_call_webhook(campaign_uuid),
                statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
                statusCallbackMethod: 'POST'
            })


        }
        catch (error) {
            this.logger.error(`Failed to send campaign message:`, error);
            throw error;
        }
    }


    async sendBulkCampaignCallMessages(
        campaignData: SendBulkCampaignMessagesDto
    ): Promise<void> {

        try {

            const campaignMessageData = await this.campaignsService.generateCampaignMessages(campaignData);

            const limit = pLimit(5);

            const uniqueContent = CampaignMessageUtils.containsPersonalizationTags(campaignData.campaign.content);

            const callPromises = campaignMessageData.map((data) =>
                limit(async () => {
                    try {
                        return await this.sendCampaignMessage(
                            data,
                            {
                                unique_content: uniqueContent,
                            },
                        );
                    } catch (error) {
                    }
                })
            );

            await Promise.allSettled(callPromises);

        }

        catch (error) {
            this.logger.error(`Failed to send bulk campaign messages:`, error);
            throw error;
        }
    }

}