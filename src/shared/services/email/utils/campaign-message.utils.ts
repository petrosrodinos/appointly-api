import { BuildCampaignMessageDataProps, CampaignMessageData } from "../interfaces/campaign-message.interfaces";


export class CampaignMessageUtils {
    static buildCampaignMessageData({ content, provider, recipient }: BuildCampaignMessageDataProps): CampaignMessageData {
        const app_url = process.env.APP_URL;
        const provider_page = `${app_url}/${provider.slug}`;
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
            recipient: {
                uuid: recipient.uuid,
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: recipient.phone,
            },
            content: content,
            provider_page: provider_page,
        };
    }
}