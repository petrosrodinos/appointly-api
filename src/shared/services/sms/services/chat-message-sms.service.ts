import { SmsIntegrationService } from "@/integrations/notifications/sms/services/sms.service";
import { Injectable, Logger } from "@nestjs/common";
import { ChatMessageData } from "../../email/interfaces/chat-message.interface";
import { CreateSms } from "@/integrations/notifications/sms/interfaces/sms.interfaces";
import { ChatMessageUtils } from "../../email/utils/chat-message.utils";
import { SendBulkChatSmsMessagesDto } from "../interfaces/chat-message.interface";
import { ChatMessageSmsUtils } from "../utils/chat-message-sms.utils";

@Injectable()
export class ChatMessageSmsService {

    private readonly logger = new Logger(ChatMessageSmsService.name);

    constructor(
        private readonly smsIntegrationService: SmsIntegrationService
    ) { }

    async sendChatMessage(
        chatMessageData: ChatMessageData,
    ): Promise<void> {
        try {

            const body = ChatMessageSmsUtils.buildChatMessageSms(chatMessageData);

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

    async sendBulkChatSmsMessages(
        { message, provider, recipients }: SendBulkChatSmsMessagesDto,
    ): Promise<void> {

        try {

            const chatMessageData = recipients.map((r) => ChatMessageUtils.buildChatMessageData({
                content: message,
                provider: provider,
                recipient: r,
            }));

            const smsPromises = chatMessageData.map((data) => this.sendChatMessage(data));

            await Promise.all(smsPromises);
        }

        catch (error) {
            this.logger.error(`Failed to send bulk chat messages:`, error);
            throw error;
        }
    }

}