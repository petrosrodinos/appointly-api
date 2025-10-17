export interface ChatMessageData {
    provider: {
        title?: string;
        slug?: string;
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
        address?: string;
        logo?: string;
    };
    sender?: {
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    recipient: {
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    content: string;
}