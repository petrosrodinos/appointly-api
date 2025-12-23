export const BookingStatuses = {
    PENDING: 'PENDING',
    PENDING_CONFIRMATION: 'PENDING_CONFIRMATION',
    CONFIRMED: 'CONFIRMED',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED',
    PENDING_PAYMENT: 'PENDING_PAYMENT',
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    CANCELLED: 'CANCELLED',
    NO_SHOW: 'NO_SHOW',
} as const;

export type BookingStatus = (typeof BookingStatuses)[keyof typeof BookingStatuses];

export interface BookingFees {
    platform_stripe_fee_amount: number;
    platform_fee_amount: number;
    stripe_fee_amount: number;
    payout_amount: number;
}


export interface BookingsChart {
    date: string;
    count: number;
    total_income: number;
}

export interface PeakData {
    label: string;
    count: number;
}
