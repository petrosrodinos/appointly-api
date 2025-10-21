import { ChatMessageData } from "../../email/interfaces/chat-message.interface";

export class ChatMessageSmsUtils {

    static buildChatMessageSms(chatMessageData: ChatMessageData) {

        const { provider, content, chat_url } = chatMessageData;

        const body = `${provider.title} has sent you a new message: ${content}. Use this link to continue the conversation: ${chat_url}${chat_url}
        `;

        return body;

    }

}