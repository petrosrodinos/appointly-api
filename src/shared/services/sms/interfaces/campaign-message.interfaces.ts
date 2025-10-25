import { Account } from "generated/prisma";

export interface SendBulkCampaignSmsMessagesDto {
    campaign_uuid: string;
    content: string;
    provider: Account;
    recipients: Account[];
}