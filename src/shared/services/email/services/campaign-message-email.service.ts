import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '@/integrations/notifications/sendgrid/utils/templates.utils';
import { CreateEmail, EmailTemplates } from '@/integrations/notifications/sendgrid/interfaces/mail.interfaces';
import { CampaignMessageData, SendBulkCampaignMessagesDto } from '../../campaigns/interfaces/campaign-message.interfaces';
import { SanitizeHtmlUtils } from '@/shared/utils/sanitize-html/sanitize-html.utils';
import { CampaignsService } from '../../campaigns/services/campaigns.service';
import * as pLimit from 'p-limit';
import { MailService } from '@/integrations/notifications/sendgrid/services/mail.service';

@Injectable()
export class CampaignMessageEmailService {
    private readonly logger = new Logger(CampaignMessageEmailService.name);

    constructor(
        private templateService: TemplateService,
        private mailService: MailService,
        private campaignsService: CampaignsService,
    ) { }


    async sendCampaignMessage(
        campaignMessageData: CampaignMessageData,
    ): Promise<void> {
        try {

            const html = await this.templateService.renderTemplate(EmailTemplates.CAMPAIGN_MESSAGE, campaignMessageData);

            const emailPayload: CreateEmail = {
                to: campaignMessageData.recipient.email,
                subject: campaignMessageData.subject,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.mailService.sendEmail(emailPayload);

        } catch (error) {
            this.logger.error(`Failed to send chat message:`, error.message);
            throw error;
        }
    }


    async sendBulkCampaignEmailMessages(
        campaignData: SendBulkCampaignMessagesDto
    ): Promise<void> {
        try {

            const safeHtml = SanitizeHtmlUtils.sanitizeHtmlCampaignContent(campaignData.content);

            const campaignMessageData = await this.campaignsService.generateCampaignMessages({ content: safeHtml, provider: campaignData.provider, recipients: campaignData.recipients, subject: campaignData.subject, campaign_uuid: campaignData.campaign_uuid });

            const limit = pLimit(5);

            const promises = campaignMessageData.map((data) =>
                limit(async () => {
                    try {
                        return await this.sendCampaignMessage(data);
                    } catch (error) {
                    }
                })
            );

            await Promise.allSettled(promises);

            return;
        } catch (error) {
            this.logger.error(`Failed to send bulk campaign messages:`, error.message);
            throw error;
        }
    }
}
