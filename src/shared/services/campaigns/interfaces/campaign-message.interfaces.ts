import { Account } from "generated/prisma";

export interface SendBulkCampaignMessagesDto {
    campaign_uuid: string;
    subject?: string;
    voice_id?: string;
    content: string;
    provider: Account;
    recipients: Account[];
}

export interface BuildCampaignMessageDataProps {
    campaign_uuid: string;
    subject?: string;
    voice_id?: string;
    content: string;
    recipient: Account;
    provider?: Account;
    serviceMap?: Map<string, any>;
}


export interface CampaignMessageData {
    provider: {
        title?: string;
        slug?: string;
        uuid?: string;
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
        address?: string;
        logo?: string;
    };
    recipient: {
        uuid?: string;
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    content: string;
    provider_page: string;
    analytics_url: string;
    subject?: string;
    campaign_uuid: string;
    voice_id?: string;
}