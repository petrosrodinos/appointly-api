export interface ProviderdAnalytics {
    total_bookings: number;
    total_customers: number;
    total_revenue: number;
    average_booking_price: number;
    average_booking_duration: number;
    most_booked_services: {
        name: string;
        count: number;
        profit: number;
    }[];
}
