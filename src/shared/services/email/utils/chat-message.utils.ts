import { AppUrls } from "@/shared/config/app-urls";
import { BuildChatMessageDataProps, ChatMessageData } from "../interfaces/chat-message.interface";


export class ChatMessageUtils {
    static buildChatMessageData({ content, provider, recipient, sender }: BuildChatMessageDataProps): ChatMessageData {
        return {
            provider: {
                uuid: provider.uuid,
                title: provider.title,
                slug: provider.slug,
                first_name: provider.first_name,
                last_name: provider.last_name,
                email: provider.email,
                phone: `${provider.phone_country_code}${provider.phone}`,
                address: provider.address,
                logo: (provider as any).logo?.url ?? null,
            },
            sender: {
                uuid: sender?.uuid,
                first_name: sender?.first_name,
                last_name: sender?.last_name,
                email: sender?.email,
                phone: `${sender?.phone_country_code}${sender?.phone}`,
            },
            recipient: {
                uuid: recipient.uuid,
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: `${recipient.phone_country_code}${recipient.phone}`,
            },
            content: content,
            chat_url: AppUrls.chat_url(provider.uuid, recipient.uuid),
        };
    }
}