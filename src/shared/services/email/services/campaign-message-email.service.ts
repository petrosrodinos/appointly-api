import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '@/integrations/notifications/mail/utils/templates.utils';
import { CreateEmail, EmailTemplates } from '@/integrations/notifications/mail/interfaces/mail.interfaces';
import { SendGridAdapter } from '@/integrations/notifications/mail/sendgrid/sendgrid.adapter';
import { CampaignMessageData, SendBulkCampaignMessagesDto } from '../interfaces/campaign-message.interfaces';
import { CampaignMessageUtils } from '../utils/campaign-message.utils';
import { SanitizeHtmlUtils } from '@/shared/utils/sanitize-html/sanitize-html.utils';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class CampaignMessageEmailService {
    private readonly logger = new Logger(CampaignMessageEmailService.name);

    constructor(
        private templateService: TemplateService,
        private sendgridAdapter: SendGridAdapter,
        private prisma: PrismaService,
    ) { }


    async sendCampaignMessage(
        campaignMessageData: CampaignMessageData,
        subject: string
    ): Promise<void> {
        try {

            const html = await this.templateService.renderTemplate(EmailTemplates.CAMPAIGN_MESSAGE, campaignMessageData);

            const emailPayload: CreateEmail = {
                to: campaignMessageData.recipient.email,
                subject: subject,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);

        } catch (error) {
            this.logger.error(`Failed to send chat message:`, error);
            throw error;
        }
    }


    async sendBulkCampaignEmailMessages(
        { content, provider, recipients, subject, campaign_uuid }: SendBulkCampaignMessagesDto
    ): Promise<void> {
        try {

            const safeHtml = SanitizeHtmlUtils.sanitizeHtmlCampaignContent(content);

            const serviceUuidTags = CampaignMessageUtils.extractUuidTags(safeHtml);

            const services = await this.prisma.service.findMany({
                where: {
                    uuid: {
                        in: serviceUuidTags,
                    },
                },
            });

            const serviceMap = new Map(services.map(s => [s.uuid, s]));

            const campaignMessageData = recipients.map((r) => CampaignMessageUtils.buildCampaignMessageData({
                content: safeHtml,
                provider: provider,
                recipient: r,
                campaign_uuid: campaign_uuid,
                serviceMap: serviceMap,
            }));

            console.log(campaignMessageData);

            return;

            const promises = campaignMessageData.map((data) => this.sendCampaignMessage(data, subject));
            await Promise.all(promises);

            return;
        } catch (error) {
            this.logger.error(`Failed to send bulk campaign messages:`, error);
            throw error;
        }
    }
}
