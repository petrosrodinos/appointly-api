import { Account } from "generated/prisma";

export interface SendBulkChatSmsMessagesDto {
    message: string;
    provider: Account;
    recipients: Account[];
}