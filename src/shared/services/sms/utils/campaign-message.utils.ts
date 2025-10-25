import { CampaignMessageData } from "../../email/interfaces/campaign-message.interfaces";

export class CampaignMessageSmsUtils {

    static buildCampaignMessageSms(campaignMessageData: CampaignMessageData): string {

        const { provider_page, content } = campaignMessageData;

        const body = `${content}, Visit our website for more information: ${provider_page}`;

        return body;
    }
}