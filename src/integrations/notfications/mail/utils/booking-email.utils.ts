import { BookingConfirmationData } from '../interfaces/booking-confirmation.interface';
import { Booking } from '@/modules/bookings/entities/booking.entity';
import { Service } from '@/modules/services/entities/service.entity';
import { Account } from 'generated/prisma';

export class BookingEmailUtils {
    static buildBookingConfirmationData(
        booking: Booking,
        service: Service,
        provider: Account,
        client: Account,
    ): BookingConfirmationData {
        const baseUrl = process.env.APP_URL;
        const urls = this.generateUrls(baseUrl, booking.uuid);
        return {
            booking: {
                uuid: booking.uuid,
                date: booking.date,
                start_time: booking.start_time,
                end_time: booking.end_time,
                status: booking.status,
                duration: booking.duration,
                price: booking.price,
                payment_type: booking.payment_type,
                location_type: booking.location_type,
                address: booking.address,
                city: booking.city,
                area: booking.area,
                client_notes: booking.client_notes,
                provider_status_change_description: booking.provider_status_change_description,
            },
            service: {
                name: service.name,
                description: service.description,
            },
            provider: {
                first_name: provider.first_name,
                last_name: provider.last_name,
                email: provider.email,
                phone: provider.phone,
                address: provider.address,
            },
            client: {
                first_name: client.first_name,
                last_name: client.last_name,
                email: client.email || '',
            },
            booking_url: urls.booking_url,
        };
    }

    static generateUrls(baseUrl: string, bookingUuid: string) {
        return {
            booking_url: `${baseUrl}/booking/${bookingUuid}`,
        };
    }
}
