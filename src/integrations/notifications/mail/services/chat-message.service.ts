import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '../utils/templates.utils';
import { CreateEmail, EmailTemplates } from '../interfaces/mail.interfaces';
import { SendGridAdapter } from '../sendgrid/sendgrid.adapter';
import { ChatMessageData } from '../interfaces/chat-message.interface';
import { Account } from 'generated/prisma';
import { ChatMessageUtils } from '../utils/chat-message.utils';

@Injectable()
export class ChatMessageService {
    private readonly logger = new Logger(ChatMessageService.name);

    constructor(
        private templateService: TemplateService,
        private sendgridAdapter: SendGridAdapter,
    ) { }


    async sendChatMessage(
        chatMessageData: ChatMessageData,
        subject: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CHAT_MESSAGE, chatMessageData);

            const emailPayload: CreateEmail = {
                to: chatMessageData.recipient.email,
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

    async sendClientMessageConfirmation(
        chatMessageData: ChatMessageData,
        subject: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CHAT_CLIENT_MESSAGE_CONFIRMATION, chatMessageData);

            const emailPayload: CreateEmail = {
                to: chatMessageData.recipient.email,
                subject: subject,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            }

            return await this.sendgridAdapter.sendEmail(emailPayload);
        }
        catch (error) {
            this.logger.error(`Failed to send chat message landing page:`, error);
            throw error;
        }
    }

    async sendBulkChatMessages(
        message: string,
        provider: Account,
        recipients: Account[],
        subject: string
    ): Promise<void> {
        try {
            const chatMessageData = recipients.map((r) => ChatMessageUtils.buildChatMessageData({
                content: message,
                provider: provider,
                recipient: r,
            }));

            const promises = chatMessageData.map((data) => this.sendChatMessage(data, subject));
            await Promise.all(promises);

            return;

        } catch (error) {
            this.logger.error(`Failed to send bulk chat messages:`, error);
            throw error;
        }
    }

}
