export interface ChatWithParticipants {
    uuid: string;
    title?: string;
    type: string;
    created_at: Date;
    updated_at: Date;
    participants: any[];
    messages?: any[];
}

export interface ChatMessage {
    uuid: string;
    chat_uuid: string;
    sender_uuid: string;
    content?: string;
    message_type: string;
    status: string;
    metadata?: any;
    created_at: Date;
    updated_at: Date;
}

export interface ChatParticipant {
    uuid: string;
    chat_uuid: string;
    account_uuid: string;
    customer_uuid?: string;
    role: string;
    joined_at: Date;
    last_read_at?: Date;
    notifications: boolean;
}

