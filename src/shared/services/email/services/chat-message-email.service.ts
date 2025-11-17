import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '@/integrations/notifications/sendgrid/utils/templates.utils';
import { CreateEmail, EmailTemplates } from '@/integrations/notifications/sendgrid/interfaces/mail.interfaces';
import { MailService } from '@/integrations/notifications/sendgrid/services/mail.service';
import { ChatMessageData, SendBulkChatMessagesDto } from '../interfaces/chat-message.interface';
import { ChatMessageUtils } from '../utils/chat-message.utils';
import { ChatType } from 'generated/prisma';

@Injectable()
export class ChatMessageEmailService {
    private readonly logger = new Logger(ChatMessageEmailService.name);

    constructor(
        private templateService: TemplateService,
        private mailService: MailService,
    ) { }


    async sendChatMessage(
        chat_type: ChatType,
        chatMessageData: ChatMessageData,
        subject: string
    ): Promise<void> {
        try {

            let html: string;

            if (chat_type === ChatType.GROUP || chat_type === ChatType.DIRECT) {
                html = await this.templateService.renderTemplate(EmailTemplates.CHAT_GROUP_MESSAGE, chatMessageData);
            } else {
                html = await this.templateService.renderTemplate(EmailTemplates.CHAT_GROUP_MESSAGE, chatMessageData);
            }

            const emailPayload: CreateEmail = {
                to: chatMessageData.recipient.email,
                subject: subject,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.mailService.sendEmail(emailPayload);

        } catch (error) {
            this.logger.error(`Failed to send chat message:`, error.message);
            throw error;
        }
    }

    async sendClientMessageConfirmation(
        chatMessageData: ChatMessageData,
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CHAT_CLIENT_MESSAGE_CONFIRMATION, chatMessageData);

            const emailPayload: CreateEmail = {
                to: chatMessageData.recipient.email,
                subject: 'Message received',
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            }

            return await this.mailService.sendEmail(emailPayload);
        }
        catch (error) {
            this.logger.error(`Failed to send chat message landing page:`, error.message);
            throw error;
        }
    }

    async sendBulkChatEmailMessages(
        { chat_type, message, provider, recipients, subject }: SendBulkChatMessagesDto
    ): Promise<void> {
        try {
            const chatMessageData = recipients.map((r) => ChatMessageUtils.buildChatMessageData({
                content: message,
                provider: provider,
                recipient: r,
            }));

            const promises = chatMessageData.map((data) => this.sendChatMessage(chat_type, data, subject));
            await Promise.all(promises);

            return;

        } catch (error) {
            this.logger.error(`Failed to send bulk chat messages:`, error.message);
            throw error;
        }
    }

}
