import { Account } from "generated/prisma";

export interface SendBulkCampaignMessagesDto {
    subject: string;
    content: string;
    provider: Account;
    recipients: Account[];
}

export interface BuildCampaignMessageDataProps {
    content: string;
    recipient: Account;
    provider?: Account;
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
    provider_page?: string;
}