export interface BookingConfirmationData {
    booking: {
        uuid: string;
        date: string;
        start_time: string;
        end_time: string;
        start_time_provider: string;
        end_time_provider: string;
        start_time_client: string;
        end_time_client: string;
        status: string;
        status_description: string;
        duration: string;
        price: number;
        payment_type: string;
        location_type: string;
        address?: string;
        city?: string;
        area?: string;
        client_notes?: string;
        provider_status_change_description?: string;
        client_status_change_description?: string;
        updated_at?: string;
        employee_name?: string;
    };
    service: {
        name: string;
        description: string;
    };
    provider: {
        title?: string;
        slug?: string;
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
        address?: string;
        logo?: string;
    };
    client: {
        first_name?: string;
        last_name?: string;
        email: string;
        phone?: string;
    };
    booking_url: string;
    provider_url: string;
    analytics_url: string;
}

