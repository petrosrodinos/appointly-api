import { SmsIntegrationService } from "@/integrations/notifications/sms/services/sms.service";
import { Injectable, Logger } from "@nestjs/common";
import { ChatMessageData } from "../../email/interfaces/chat-message.interface";
import { CreateSms } from "@/integrations/notifications/sms/interfaces/sms.interfaces";
import { ChatMessageUtils } from "../../email/utils/chat-message.utils";
import { SendBulkChatSmsMessagesDto } from "../interfaces/chat-message.interface";
import { ChatMessageSmsUtils } from "../utils/chat-message-sms.utils";
import { ChatType } from "generated/prisma";
import { CampaignMessageUtils } from "../../email/utils/campaign-message.utils";

@Injectable()
export class ChatMessageSmsService {

    private readonly logger = new Logger(ChatMessageSmsService.name);

    constructor(
        private readonly smsIntegrationService: SmsIntegrationService
    ) { }

    async sendChatMessage(
        chat_type: ChatType,
        chatMessageData: ChatMessageData,
    ): Promise<void> {
        try {

            let body: string;

            if (chat_type === ChatType.GROUP || chat_type === ChatType.DIRECT) {
                body = ChatMessageSmsUtils.buildGroupChatMessageSms(chatMessageData);
            } else {
                body = ChatMessageSmsUtils.buildInternalChatMessageSms(chatMessageData);
            }

            const smsPayload: CreateSms = {
                to: `+30${chatMessageData.recipient.phone}`,
                from: chatMessageData.provider.slug.toUpperCase(),
                body: body,
            };

            return await this.smsIntegrationService.sendSms(smsPayload);

        }
        catch (error) {
            this.logger.error(`Failed to send chat message:`, error);
            throw error;
        }
    }

    async sendClientMessageConfirmation(
        chatMessageData: ChatMessageData,
    ): Promise<void> {

        try {

            const body = ChatMessageSmsUtils.buildClientMessageConfirmationSms(chatMessageData);

            const smsPayload: CreateSms = {
                to: `+30${chatMessageData.recipient.phone}`,
                from: chatMessageData.provider.slug.toUpperCase(),
                body: body
            };

            return await this.smsIntegrationService.sendSms(smsPayload);

        }
        catch (error) {
            this.logger.error(`Failed to send client message confirmation:`, error);
            throw error;
        }
    }

    async sendBulkChatSmsMessages(
        { chat_type, message, provider, recipients }: SendBulkChatSmsMessagesDto,
    ): Promise<void> {

        try {

            const chatMessageData = recipients.map((r) => CampaignMessageUtils.buildCampaignMessageData({
                content: message,
                provider: provider,
                recipient: r,
            }));

            const smsPromises = chatMessageData.map((data) => this.sendChatMessage(chat_type, data));

            await Promise.all(smsPromises);
        }

        catch (error) {
            this.logger.error(`Failed to send bulk chat messages:`, error);
            throw error;
        }
    }

}