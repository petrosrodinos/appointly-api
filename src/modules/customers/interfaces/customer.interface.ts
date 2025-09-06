import { Account } from "generated/prisma";

export interface CustomerResponse {
    id: number;
    uuid: string;
    provider_uuid: string;
    client_uuid: string;
    created_at: Date;
    updated_at: Date;
    provider?: Account;
    client?: Account
}

export interface CustomerListResponse {
    data: CustomerResponse[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    }
}
