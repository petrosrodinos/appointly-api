import { Campaign } from 'generated/prisma';

export interface PaginatedCampaignsResponse {
    data: Campaign[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
}

export interface CampaignAnalyticsResponse {
    total_campaigns: number;
    active_campaigns: number;
    total_sent: number;
    total_delivered: number;
    total_opened: number;
    total_clicked: number;
    delivery_rate: number;
    open_rate: number;
    click_rate: number;
}


export interface CustomerSegment {
    count: number;
    percentage: number;
    total_customers: number;
    cost: number;
    has_enough_credits: boolean;
    missing_credits: number;
}

export interface GenerateCampaignContentResponse {
    content: string;
    subject?: string;
}

export interface CustomerSegmentResponse {
    segmentCustomers: any[];
    segmentCount: number;
    total_customers: number;
    percentage: number;
    cost: number;
}



