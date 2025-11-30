import { ApiUrls, AppUrls } from "@/shared/config/app-urls";
import { BuildCampaignMessageDataProps, CampaignMessageData } from "../interfaces/campaign-message.interfaces";
import { validate } from 'uuid';
export class CampaignMessageUtils {

    static buildCampaignMessageData({ content, provider, recipient, campaign_uuid, subject, voice_id }: BuildCampaignMessageDataProps): CampaignMessageData {

        const data = this.buildMessageData({ content, provider, recipient, campaign_uuid, subject, voice_id });

        // if (serviceMap) {
        //     replacedContent = this.replaceServiceTags(replacedContent, serviceMap);
        // }

        data.content = this.replacePersonalizationTags(data.content, data);
        data.subject = this.replacePersonalizationTags(data.subject, data);

        return data;

    }

    static buildMessageData({ content, provider, recipient, campaign_uuid, subject, voice_id }: BuildCampaignMessageDataProps): CampaignMessageData {
        const provider_page = `${AppUrls.provider_page(provider.slug)}?utm_source=campaign&utm_campaign=${campaign_uuid}`;
        const analytics_url = ApiUrls.campaign_email_open(campaign_uuid);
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
            recipient: {
                uuid: recipient.uuid,
                first_name: recipient.first_name,
                last_name: recipient.last_name,
                email: recipient.email,
                phone: `${recipient.phone_country_code}${recipient.phone}`,
            },
            content: content,
            subject: subject,
            provider_page: provider_page,
            analytics_url: analytics_url,
            campaign_uuid: campaign_uuid,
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