import { Account } from "generated/prisma";

export interface SendBulkCampaignSmsMessagesDto {
    content: string;
    provider: Account;
    recipients: Account[];
}