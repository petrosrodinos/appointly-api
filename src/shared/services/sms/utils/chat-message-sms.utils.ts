import { ChatMessageData } from "../../email/interfaces/chat-message.interface";
import { ChatType } from "generated/prisma";

export class ChatMessageSmsUtils {

    static buildGroupChatMessageSms(chatMessageData: ChatMessageData) {

        const { provider, content, chat_url } = chatMessageData;

        const body = `${provider.title} has sent you a message: ${content}. Please follow this link to continue our conversation: ${chat_url}${chat_url}
        `;

        return body;

    }


    static buildInternalChatMessageSms(chatMessageData: ChatMessageData) {

        const { provider, content } = chatMessageData;

        const body = `${provider.title} has sent you a message: ${content}.`;

        return body;

    }

    static buildClientMessageConfirmationSms(chatMessageData: ChatMessageData) {

        const { content, chat_url } = chatMessageData;

        const body = `We received your message: ${content}. Please follow the below link to continue our conversation: ${chat_url}
        `;

        return body;
    }

}