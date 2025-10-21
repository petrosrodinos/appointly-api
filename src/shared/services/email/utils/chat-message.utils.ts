import { Account } from "generated/prisma";
import { ChatMessageData } from "../interfaces/chat-message.interface";

interface BuildChatMessageDataProps {
    content: string;
    provider: Account;
    recipient: Account;
    sender?: Account;
}

export class ChatMessageUtils {
    static buildChatMessageData({ content, provider, recipient, sender }: BuildChatMessageDataProps): ChatMessageData {
        const app_url = process.env.APP_URL;
        const chat_url = `${app_url}/chat/${provider.uuid}/${recipient.uuid}`;
        return {
            provider: {
                uuid: provider.uuid,
                title: provider.title,
                slug: provider.slug,
                first_name: provider.first_name,
                last_name: provider.last_name,
                email: provider.email,
                phone: provider.phone,
                address: provider.address,
                logo: (provider as any).logo?.url ?? null,
            },
            sender: {
                uuid: sender?.uuid,
                first_name: sender?.first_name,
                last_name: sender?.last_name,
                email: sender?.email,
                phone: sender?.phone,
            },
            recipient: {
                uuid: recipient.uuid,
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: recipient.phone,
            },
            content: content,
            chat_url: chat_url,
        };
    }
}