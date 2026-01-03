import { ApiUrls, AppUrls } from "@/shared/config/app-urls";
import { BuildCampaignMessageDataProps, CampaignMessageData } from "../interfaces/campaign-message.interfaces";
import { validate } from 'uuid';
export class CampaignMessageUtils {

    static buildCampaignMessageData(payload: BuildCampaignMessageDataProps): CampaignMessageData {

        const data = this.buildMessageData(payload);

        // if (serviceMap) {
        //     replacedContent = this.replaceServiceTags(replacedContent, serviceMap);
        // }

        data.content = this.replacePersonalizationTags(data.content, data);
        data.subject = this.replacePersonalizationTags(data.subject, data);

        return data;

    }

    static buildMessageData(payload: BuildCampaignMessageDataProps): CampaignMessageData {

        const { campaign, recipient, voice_id } = payload;

        const { account, content, subject, uuid, channel } = campaign;

        const provider_page = `${AppUrls.provider_page(account.slug)}?utm_source=campaign&utm_campaign=${campaign.uuid}`;
        const analytics_url = ApiUrls.campaign_email_open(uuid);

        return {
            provider: {
                uuid: account.uuid,
                title: account.title,
                slug: account.slug,
                first_name: account.first_name,
                last_name: account.last_name,
                email: account.email,
                phone: `${account.phone_country_code}${account.phone}`,
                address: account.address,
                logo: (account as any).logo?.url ?? null,
            },
            recipient: {
                uuid: recipient.uuid,
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: `${recipient.phone_country_code}${recipient.phone}`,
            },
            content: content,
            subject: subject,
            channel: channel,
            provider_page: provider_page,
            analytics_url: analytics_url,
            campaign_uuid: uuid,
            voice_id: voice_id,
        };
    }

    static replacePersonalizationTags(content: string, campaignMessageData: CampaignMessageData) {
        const { provider, recipient, provider_page } = campaignMessageData;

        const personalizationTags = [
            {
                tag: "{{customer_name}}",
                replacement: recipient.first_name,
            },
            {
                tag: "{{customer_last_name}}",
                replacement: recipient.last_name,
            },
            {
                tag: "{{business_name}}",
                replacement: provider.title,
            },
            {
                tag: "{{site_link}}",
                replacement: provider_page,
            },
            {
                tag: "{{review_link}}",
                replacement: AppUrls.review_url(provider.uuid, recipient.uuid),
            },
        ]

        let replacedContent = content ?? '';
        personalizationTags.forEach((tag) => {
            replacedContent = replacedContent.replaceAll(tag.tag, tag.replacement);
        });
        return replacedContent;
    }

    static containsPersonalizationTags(content: string): boolean {
        return content.includes('{{') && content.includes('}}');
    }

    static replaceServiceTags(content: string, serviceMap: Map<string, any>): string {
        return content.replace(/\{\{(.*?)\}\}/g, (_, tag) => {
            const cleanTag = tag.trim();

            if (validate(cleanTag)) {
                const service = serviceMap.get(cleanTag);
                if (service) {
                    return `${process.env.APP_URL}/book/${service.uuid}`;
                }
            }

            return `{{${cleanTag}}}`;
        });
    }

    static extractUuidTags(content: string): string[] {
        const allTags = [...content.matchAll(/\{\{(.*?)\}\}/g)].map(m => m[1]);
        return allTags.filter(tag => validate(tag));
    }
}