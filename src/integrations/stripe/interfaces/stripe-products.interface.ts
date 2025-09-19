export interface StripeProduct {
    id: string;
    name: string;
    description?: string;
    active: boolean;
    created: number;
    metadata?: Record<string, string>;
}

export interface StripePrice {
    id: string;
    product_id: string;
    unit_amount: number;
    currency: string;
    active: boolean;
    type: 'one_time' | 'recurring';
    created: number;
    metadata?: Record<string, string>;
}

export interface CreateProductRequest {
    name: string;
    description?: string;
    metadata?: Record<string, string>;
}

export interface CreatePriceRequest {
    product_id: string;
    unit_amount: number;
    currency: string;
    type: 'one_time' | 'recurring';
    metadata?: Record<string, string>;
}

export interface UpdatePriceRequest {
    price?: number;
    active?: boolean;
    metadata?: Record<string, string>;
}

export interface UpdateProductRequest {
    active?: boolean;
    name?: string;
    description?: string;
    metadata?: Record<string, string>;
}