import { BookingConfirmationData } from '../interfaces/booking-confirmation.interface';
import { Booking } from '@/modules/bookings/entities/booking.entity';
import { Service } from '@/modules/services/entities/service.entity';
import { Account, BookingStatus, LocationType, PaymentType } from 'generated/prisma';

export class BookingEmailUtils {
    static buildBookingConfirmationData(
        booking: Booking,
        service: Service,
        provider: Account,
        client: Account,
    ): BookingConfirmationData {
        const urls = {
            app: process.env.APP_URL,
            landing: process.env.LANDING_URL,
            api: process.env.API_URL
        }
        const { booking_url, provider_url, analytics_url } = this.generateUrls(urls, booking.uuid, provider.slug);
        const { label, description } = this.getStatusLabelAndDescription(booking.status);
        return {
            booking: {
                uuid: `${booking.uuid.slice(0, 4)}...${booking.uuid.slice(-4)}`,
                date: booking.date,
                start_time: booking.start_time,
                end_time: booking.end_time,
                status: label,
                status_description: description,
                duration: booking.duration,
                price: booking.price,
                payment_type: this.getPaymentTypeLabel(booking.payment_type),
                location_type: this.getLocationTypeLabel(booking.location_type),
                address: booking.location_type === LocationType.OFFICE ? provider.address : booking.address,
                city: booking.location_type === LocationType.OFFICE ? provider.city : booking.city,
                area: booking.location_type === LocationType.OFFICE ? provider.area : booking.area,
                client_notes: booking.client_notes,
                provider_status_change_description: booking.provider_status_change_description,
                client_status_change_description: booking.client_status_change_description,
                updated_at: booking.updated_at.toISOString(),
            },
            service: {
                name: service.name,
                description: service.description,
            },
            provider: {
                title: provider.title,
                slug: provider.slug,
                first_name: provider.first_name,
                last_name: provider.last_name,
                email: provider.email,
                phone: provider.phone,
                address: provider.address,
                logo: (provider as any)?.logo?.url,
            },
            client: {
                first_name: client.first_name,
                last_name: client.last_name,
                email: client.email || '',
                phone: client.phone || '',
            },
            booking_url: booking_url,
            provider_url: provider_url,
            analytics_url: analytics_url
        };
    }

    static generateUrls(urls: any, booking_uuid: string, slug: string) {
        return {
            booking_url: `${urls.app}/booking/${booking_uuid}`,
            provider_url: `${urls.landing}/${slug}`,
            analytics_url: `${urls.api}/analytics-events/booking/email/open/${booking_uuid}`
        };
    }

    static getStatusLabelAndDescription(status: BookingStatus) {

        switch (status) {
            case BookingStatus.PENDING:
                return { label: 'Pending', description: 'Your booking is pending confirmation from the provider.' };
            case BookingStatus.CONFIRMED:
                return { label: 'Confirmed', description: 'Your booking has been confirmed by the provider.' };
            case BookingStatus.CANCELLED:
                return { label: 'Cancelled', description: 'Your booking has been cancelled by the provider.' };
            case BookingStatus.COMPLETED:
                return { label: 'Completed', description: 'Your booking has been completed by the provider.' };
            case BookingStatus.NO_SHOW:
                return { label: 'No Show', description: 'Your booking has been marked as a no show by the provider.' };
            default:
                return { label: 'Pending', description: 'Your booking is pending confirmation from the provider.' };
        }
    }

    static getPaymentTypeLabel(payment_type: PaymentType) {
        switch (payment_type) {
            case PaymentType.CARD:
                return 'Card';
            case PaymentType.CASH:
                return 'Cash';
            case PaymentType.BANK_TRANSFER:
                return 'Bank Transfer';
            case PaymentType.ONLINE_PAYMENT:
                return 'Online Payment';
            default:
                return 'Unknown';
        }
    }

    static getLocationTypeLabel(location_type: LocationType) {
        switch (location_type) {
            case LocationType.ONLINE:
                return 'Online';
            case LocationType.HOME:
                return 'Home';
            case LocationType.OFFICE:
                return 'Office';
            default:
                return 'Unknown';
        }
    }
}
