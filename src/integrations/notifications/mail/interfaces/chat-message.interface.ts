export interface ChatMessageData {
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
    sender?: {
        uuid?: string;
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    recipient: {
        uuid?: string;
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    chat_url?: string;
    content: string;
}