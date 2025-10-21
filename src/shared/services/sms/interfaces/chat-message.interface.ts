import { Account, ChatType } from "generated/prisma";

export interface SendBulkChatSmsMessagesDto {
    chat_type: ChatType;
    message: string;
    provider: Account;
    recipients: Account[];
}