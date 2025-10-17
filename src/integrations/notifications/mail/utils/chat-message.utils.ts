import { Account } from "generated/prisma";
import { ChatMessageData } from "../interfaces/chat-message.interface";

export class ChatMessageUtils {
    static buildChatMessageData(
        content: string,
        provider: Account,
        recipient: Account,
        sender?: Account,
    ): ChatMessageData {
        return {
            provider: {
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
                first_name: sender?.first_name,
                last_name: sender?.last_name,
                email: sender?.email,
                phone: sender?.phone,
            },
            recipient: {
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: recipient.phone,
            },
            content: content,
        };
    }
}