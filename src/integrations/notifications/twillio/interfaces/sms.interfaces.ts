export interface CreateSms {
    from?: string;
    to: string;
    body: string;
}

export interface ShortCode {
    app_name: ShortCodeType;
}

export const ShortCodeTypes = {
    app_name: 'APPOINTMY',
} as const;

export type ShortCodeType = (typeof ShortCodeTypes)[keyof typeof ShortCodeTypes];