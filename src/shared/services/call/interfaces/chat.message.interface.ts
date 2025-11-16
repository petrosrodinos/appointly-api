import { Account, ChatType } from "generated/prisma";


export interface SendBulkChatCallMessagesDto {
    voice_id: string;
    chat_type: ChatType;
    message: string;
    provider: Account;
    recipients: Account[];
}