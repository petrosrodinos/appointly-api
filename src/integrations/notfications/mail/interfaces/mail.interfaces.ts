export interface CreateEmail {
    to: string;
    subject: string;
    text?: string;
    from?: string;
    html?: any;
    attachments?: any[];
    cc?: string[];
    bcc?: string[];
    replyTo?: string;
    headers?: Record<string, string>;
    template_id?: string;
    dynamic_template_data?: Record<string, any>;
}

export interface CreateContact {
    email: string;
    first_name?: string;
    last_name?: string;
    external_id?: string;
    list_id?: string;
}

export interface AddRecipientsToList {
    list_id: string;
    recipients_ids: string[];
}

export interface EmailFromAddress {
    verification: string;
    confirmation: string;
}

export interface GetListRecipients {
    list_id: string;
    page?: number;
    page_size?: number;
}

export const EmailTemplates = {
    BOOKING_CONFIRMATION: 'booking-confirmation',
    BOOKING_COMPLETION: 'booking-completion',
    BOOKING_UPDATE: 'booking-update',
    BOOKING_CANCELLATION: 'booking-cancellation',
} as const;

export type EmailTemplate = (typeof EmailTemplates)[keyof typeof EmailTemplates];


