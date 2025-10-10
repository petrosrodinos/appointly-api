export interface CreateSms {
    from?: string;
    to: string;
    body: string;
}

export interface ShortCode {
    sentify: ShortCodeType;
}

export const ShortCodeTypes = {
    sentify: 'APPOINTLY',
} as const;

export type ShortCodeType = (typeof ShortCodeTypes)[keyof typeof ShortCodeTypes];