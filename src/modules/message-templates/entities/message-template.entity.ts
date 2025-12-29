import { MessageChannel } from 'generated/prisma';

export class MessageTemplate {
    id: number;
    uuid: string;
    account_uuid: string;
    name?: string;
    channel: MessageChannel;
    subject?: string;
    voice_uuid?: string;
    content: string;
    metadata?: any;
    created_at: Date;
    updated_at: Date;
}
