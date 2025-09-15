import { CreateEmail } from './mail.interfaces';

export interface BookingConfirmationData {
    booking: {
        uuid: string;
        date: string;
        start_time: string;
        end_time: string;
        status: string;
        duration: number;
        price: number;
        payment_type: string;
        location_type: string;
        address?: string;
        city?: string;
        area?: string;
        client_notes?: string;
        provider_status_change_description?: string;
    };
    service: {
        name: string;
        description: string;
    };
    provider: {
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
        address?: string;
    };
    client: {
        first_name?: string;
        last_name?: string;
        email: string;
    };
    booking_url: string;
}

export interface BookingConfirmationEmail extends CreateEmail {
    template_data: BookingConfirmationData;
}
