import { SmsIntegrationService } from "@/integrations/notifications/sms/services/sms.service";
import { Injectable, Logger } from "@nestjs/common";
import { CreateSms } from "@/integrations/notifications/sms/interfaces/sms.interfaces";
import { CampaignMessageData } from "../../email/interfaces/campaign-message.interfaces";
import { CampaignMessageSmsUtils } from "../utils/campaign-message.utils";
import { SendBulkCampaignSmsMessagesDto } from "../interfaces/campaign-message.interfaces";
import { CampaignMessageUtils } from "../../email/utils/campaign-message.utils";

@Injectable()
export class CampaignMessageSmsService {

    private readonly logger = new Logger(CampaignMessageSmsService.name);

    constructor(
        private readonly smsIntegrationService: SmsIntegrationService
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
        { content, provider, recipients, campaign_uuid }: SendBulkCampaignSmsMessagesDto,
    ): Promise<void> {

        try {

            const campaignMessageData = recipients.map((r) => CampaignMessageUtils.buildCampaignMessageData({
                content: content,
                provider: provider,
                recipient: r,
                campaign_uuid: campaign_uuid,
            }));

            const smsPromises = campaignMessageData.map((data) => this.sendCampaignMessage(data));

            await Promise.all(smsPromises);
        }

        catch (error) {
            this.logger.error(`Failed to send bulk campaign messages:`, error);
            throw error;
        }
    }

}