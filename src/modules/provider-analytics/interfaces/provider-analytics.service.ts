export interface ProviderdAnalytics {
    total_bookings: {
        all: number;
        month: number;
    };
    total_customers: {
        all: number;
        month: number;
    };
    total_revenue: {
        all: number;
        month: number;
    };
    average_booking_price: number;
    average_booking_duration: number;
    profile_views: number;
    booking_page_views: number;
    conversion_rate: number;
    no_show_rate: number;
    cancellation_rate: number;
    most_booked_services: {
        name: string;
        count: number;
        profit: number;
    }[];
    ratings_sentiment?: string;
    analytics_sentiment?: string;
}