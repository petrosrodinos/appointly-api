export interface StripeCoupon {
    id: string;
    name?: string;
    amount_off?: number;
    percent_off?: number;
    currency?: string;
    duration: 'forever' | 'once' | 'repeating';
    duration_in_months?: number;
    max_redemptions?: number;
    redeem_by?: number;
    times_redeemed?: number;
    valid: boolean;
    applies_to?: {
        products?: string[];
    };
    created: number;
    metadata?: Record<string, string>;
}

export interface CreateCouponRequest {
    name?: string;
    amount_off?: number;
    percent_off?: number;
    currency?: string;
    duration: 'forever' | 'once' | 'repeating';
    duration_in_months?: number;
    max_redemptions?: number;
    redeem_by?: number;
    applies_to?: {
        products?: string[];
    };
    metadata?: Record<string, string>;
}

export interface UpdateCouponRequest {
    name?: string;
    metadata?: Record<string, string>;
}
