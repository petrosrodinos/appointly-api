import { SmsIntegrationService } from "@/integrations/notifications/sms/services/sms.service";
import { Injectable, Logger } from "@nestjs/common";
import { CreateSms } from "@/integrations/notifications/sms/interfaces/sms.interfaces";
import { CampaignMessageData, SendBulkCampaignMessagesDto } from "../../campaigns/interfaces/campaign-message.interfaces";
import { CampaignMessageSmsUtils } from "../utils/campaign-message.utils";
import { CampaignsService } from "../../campaigns/services/campaigns.service";
import * as pLimit from "p-limit";

@Injectable()
export class CampaignMessageSmsService {

    private readonly logger = new Logger(CampaignMessageSmsService.name);

    constructor(
        private readonly smsIntegrationService: SmsIntegrationService,
        private readonly campaignsService: CampaignsService,
    ) { }

    async sendCampaignMessage(
        campaignMessageData: CampaignMessageData,
    ): Promise<void> {
        try {

            const body = CampaignMessageSmsUtils.buildCampaignMessageSms(campaignMessageData);

            const smsPayload: CreateSms = {
                to: `+30${campaignMessageData.recipient.phone}`,
                from: campaignMessageData.provider.slug.toUpperCase(),
                body: body,
            };

            return await this.smsIntegrationService.sendSms(smsPayload);

        }
        catch (error) {
            this.logger.error(`Failed to send campaign message:`, error);
            throw error;
        }
    }


    async sendBulkCampaignSmsMessages(
        campaignData: SendBulkCampaignMessagesDto
    ): Promise<void> {

        try {

            const campaignMessageData = await this.campaignsService.generateCampaignMessages({ content: campaignData.content, provider: campaignData.provider, recipients: campaignData.recipients, campaign_uuid: campaignData.campaign_uuid });

            const limit = pLimit(5);

            const smsPromises = campaignMessageData.map((data) =>
                limit(async () => {
                    try {
                        return await this.sendCampaignMessage(data);
                    } catch (error) {
                    }
                })
            );

            await Promise.allSettled(smsPromises);
        }

        catch (error) {
            this.logger.error(`Failed to send bulk campaign messages:`, error);
            throw error;
        }
    }

}