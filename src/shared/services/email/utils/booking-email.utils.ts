import { BookingConfirmationData } from '../interfaces/booking-confirmation.interface';
import { Booking } from '@/modules/bookings/entities/booking.entity';
import { Service } from '@/modules/services/entities/service.entity';
import { ApiUrls, AppUrls } from '@/shared/config/app-urls';
import { Account, BookingStatus, LocationType, PaymentType, DurationUnit } from 'generated/prisma';
import { DateTime } from 'luxon';

export class BookingEmailUtils {
    static buildBookingConfirmationData(
        booking: Booking,
        service: Service,
        provider: Account,
        client: Account,
    ): BookingConfirmationData {
        const { label, description } = this.getStatusLabelAndDescription(booking.status);

        const providerTimezone = booking.provider_timezone;
        const clientTimezone = booking.client_timezone;

        const startAt = DateTime.fromJSDate(booking.start_at)
        const endAt = DateTime.fromJSDate(booking.end_at);

        const start_time_provider = startAt ? startAt.setZone(providerTimezone).toFormat('HH:mm') : booking.start_time;
        const end_time_provider = endAt ? endAt.setZone(providerTimezone).toFormat('HH:mm') : booking.end_time;
        const start_time_client = startAt ? startAt.setZone(clientTimezone).toFormat('HH:mm') : booking.start_time;
        const end_time_client = endAt ? endAt.setZone(clientTimezone).toFormat('HH:mm') : booking.end_time;

        return {
            booking: {
                uuid: `${booking.uuid.slice(0, 4)}...${booking.uuid.slice(-4)}`,
                date: booking.date,
                start_time: booking.start_time,
                end_time: booking.end_time,
                start_time_provider,
                end_time_provider,
                start_time_client,
                end_time_client,
                status: label,
                status_description: description,
                duration: this.formatDuration(booking.duration, service.duration_unit),
                price: booking.price,
                employee_name: booking?.employee?.employee ? `${booking.employee?.employee?.first_name} ${booking.employee?.employee?.last_name}`.trim().toUpperCase() : null,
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
                phone: `${provider.phone_country_code}${provider.phone}`,
                address: provider.address,
                logo: (provider as any)?.logo?.url,
            },
            client: {
                first_name: client.first_name,
                last_name: client.last_name,
                email: client.email || '',
                phone: `${client.phone_country_code}${client.phone}`,
            },
            booking_url: AppUrls.booking_url(booking.uuid),
            provider_url: AppUrls.provider_page(provider.slug),
            analytics_url: ApiUrls.booking_email_open(booking.uuid)
        };
    }


    static getStatusLabelAndDescription(status: BookingStatus) {

        switch (status) {
            case BookingStatus.PENDING:
                return { label: 'Pending', description: 'Your booking is pending confirmation.' };
            case BookingStatus.PENDING_CONFIRMATION:
                return { label: 'Pending Confirmation', description: 'Your booking is pending confirmation.' };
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

    static formatDuration(duration: number, durationUnit?: DurationUnit | null): string {
        if (!durationUnit) {
            return `${duration}m`;
        }

        const unitMap: Record<DurationUnit, string> = {
            [DurationUnit.MINUTES]: 'm',
            [DurationUnit.HOURS]: 'h',
            [DurationUnit.DAYS]: 'd',
            [DurationUnit.WEEKS]: 'w',
            [DurationUnit.MONTHS]: 'mo',
            [DurationUnit.YEARS]: 'y',
        };

        return `${duration}${unitMap[durationUnit]}`;
    }
}
