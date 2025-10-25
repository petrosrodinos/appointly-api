import { CampaignMessageData } from "../../email/interfaces/campaign-message.interfaces";

export class CampaignMessageSmsUtils {

    static buildCampaignMessageSms(campaignMessageData: CampaignMessageData): string {

        const { analytics_url, content } = campaignMessageData;

        const body = `${content}, Visit our website for more information: ${analytics_url}`;

        return body;
    }
}