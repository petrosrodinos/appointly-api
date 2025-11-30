import { BadRequestException, Injectable } from "@nestjs/common";
import { ClientChatMessageNotificationsData } from "../interfaces/booking-notifications.interfaces";
import { MessageChannel } from "generated/prisma";
import { ChatMessageUtils } from "../../email/utils/chat-message.utils";
import { ChatMessageSmsService } from "../../sms/services/chat-message-sms.service";
import { ChatMessageEmailService } from "../../email/services/chat-message-email.service";

@Injectable()
export class ChatNotificationsService {
    constructor(
        private readonly chatMessageEmailService: ChatMessageEmailService,
        private readonly chatMessageSmsService: ChatMessageSmsService,
    ) { }

    async sendClientChatMessageConfirmation(payload: ClientChatMessageNotificationsData): Promise<void> {

        try {

            const { content, provider, recipient, confirmation_message_channel } = payload;

            const chatMessageData = ChatMessageUtils.buildChatMessageData(
                {
                    content,
                    provider,
                    recipient,
                }
            );

            if (confirmation_message_channel === MessageChannel.EMAIL && recipient.email) {
                await this.chatMessageEmailService.sendClientMessageConfirmation(chatMessageData);
            }
            if (confirmation_message_channel === MessageChannel.SMS && recipient.phone) {
                await this.chatMessageSmsService.sendClientMessageConfirmation(chatMessageData);
            }

        } catch (error) {
            throw new BadRequestException('Failed to send chat message confirmation to client', error.message);
        }
    }
}   