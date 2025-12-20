import { BookingConfirmationData } from '@/shared/services/email/interfaces/booking-confirmation.interface';
import { LocationType } from 'generated/prisma';

export class BookingSmsUtils {

    static buildBookingConfirmationSms(bookingData: BookingConfirmationData) {

        const { booking, service, provider, client, booking_url } = bookingData;

        const body = `
            Hello ${client.first_name},
            Your booking at ${provider.title} for ${service.name} has been confirmed.
            Booking details:
            - Date: ${booking.date}
            - Time: ${booking.start_time_client} - ${booking.end_time_client}
            - Price: ${booking.price}
            ${booking.location_type === LocationType.HOME ? `- Location: ${booking.address}` : ''}
        You can view your booking details at ${booking_url}.
        `;

        return body;
    }

    static buildBookingCancellationSms(bookingData: BookingConfirmationData) {

        const { booking, service, provider, client, booking_url } = bookingData;

        const body = `
            Hello ${client.first_name},
            Your booking at ${provider.title} for ${service.name} has been cancelled.
            Booking details:
            - Date: ${booking.date}
            - Time: ${booking.start_time_client} - ${booking.end_time_client}
            - Price: ${booking.price}
        You can view your booking details at ${booking_url}.
        `;

        return body;
    }

    static buildBookingCompletionSms(bookingData: BookingConfirmationData) {

        const { service, provider, client, booking_url } = bookingData;

        const body = `
            Hello ${client.first_name},
            Your booking at ${provider.title} for ${service.name} has been completed.
            You can leave a review at ${booking_url}.
        `;

        return body;
    }

    static buildBookingUpdateSms(bookingData: BookingConfirmationData) {

        const { booking, service, provider, client, booking_url } = bookingData;

        const body = `
            Hello ${client.first_name},
            Your booking at ${provider.title} for ${service.name} has been updated.
            Booking details:
            - Date: ${booking.date}
            - Time: ${booking.start_time_client} - ${booking.end_time_client}
            - Price: ${booking.price}
            ${booking.location_type === LocationType.HOME ? `- Location: ${booking.address}` : ''}

        You can view your booking details at ${booking_url}.
        `;

        return body;
    }

}