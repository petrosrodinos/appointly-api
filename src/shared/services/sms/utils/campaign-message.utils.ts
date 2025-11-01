import { CampaignMessageData } from "../../email/interfaces/campaign-message.interfaces";

export class CampaignMessageSmsUtils {

    static buildCampaignMessageSms(campaignMessageData: CampaignMessageData): string {

        const { content } = campaignMessageData;

        const body = `${content}`;

        return body;
    }
}