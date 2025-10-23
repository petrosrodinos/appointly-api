import { Account, Booking, CampaignChannel } from "generated/prisma";

export interface Customer {
    id: number;
    uuid: string;
    provider_uuid: string;
    client_uuid: string;
    created_at: Date;
    updated_at: Date;
    provider?: Account;
    client_bookings?: Booking[];
    client?: Account;
    total_amount?: number;
    total_bookings?: number;
    average_spend?: number;
    first_visit?: Date;
    last_visit?: Date;
    cancellation_rate?: number;
    no_show_rate?: number;
    favorite_services?: string[];
}

export interface CustomerListResponse {
    data: Customer[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    }
}

export interface CustomerAnalytics {
    total_customers: number;
    new_customers: {
        this_month: number;
        this_week: number;
    };
    repeat_customers: {
        count: number;
        percentage: number;
    };
    one_time_customers: {
        count: number;
        percentage: number;
    };
    churned_customers: {
        count: number;
        percentage: number;
    };
    retention_rate: number;
}
