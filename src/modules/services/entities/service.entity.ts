import { Account, LocationType, PaymentType, Document } from 'generated/prisma';

export class Service {
    id: number;
    uuid: string;
    account_uuid: string;
    name: string;
    description: string;
    price: number;
    slots?: number;
    duration: number;
    location_types: LocationType[];
    payment_types: PaymentType[];
    visible: boolean;
    stripe_product_id?: string;
    created_at: Date;
    updated_at: Date;
    account?: Account;
    images?: Document[];
}

export class PaginatedServicesResponse {
    data: Service[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
}