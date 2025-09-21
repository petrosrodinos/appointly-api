import { Account, Booking, PaymentStatus } from "generated/prisma";

export class Payment {
    id: number;
    uuid: string;
    booking_uuid: string;
    client_uuid: string;
    amount: number;
    status: PaymentStatus;
    metadata: any;
    stripe_session_id: string;
    stripe_payment_intent: string;
    stripe_charge_id: string;
    stripe_payment_url: string;
    platform_fee_amount: number;
    stripe_fee_amount: number;
    payout_amount: number;
    currency: string;
    created_at: Date;
    updated_at: Date;
    booking: Booking;
    client: Account;
    provider?: Account;
}


export class PaginatedPaymentsResponse {
    data: Payment[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
}