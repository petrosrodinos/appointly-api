import { Account, Campaign, MessageChannel } from "generated/prisma";

export interface SendBulkCampaignMessagesDto {
    campaign: Campaign & { account: Account };
    voice_id?: string;
    recipients: Account[];
}

export interface BuildCampaignMessageDataProps {
    campaign: Campaign & { account: Account };
    voice_id?: string;
    recipient: Account;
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
    channel: MessageChannel;
    content: string;
    provider_page: string;
    analytics_url: string;
    subject?: string;
    campaign_uuid: string;
    voice_id?: string;
}