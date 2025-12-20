import { DateTime } from 'luxon';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto } from '../dto/create-booking.dto';
import { Service } from 'generated/prisma';
import { BookingFees as BookingFeesConfig } from '@/shared/config/booking-fees';
import { BookingFees } from '../interfaces/booking.interface';

export const bookingOverlapQuery = (
    createBookingDto: CreateBookingFromProviderDto | CreateBookingFromClientDto,
    service: Service,
    timezone: string,
) => {
    const accountTimezone = timezone || 'UTC';

    const bookingStartDateTime = DateTime.fromFormat(
        `${createBookingDto.date} ${createBookingDto.start_time}`,
        'yyyy-MM-dd HH:mm',
        { zone: accountTimezone }
    );

    if (!bookingStartDateTime.isValid) {
        throw new Error(`Invalid date/time: ${createBookingDto.date} ${createBookingDto.start_time} in timezone ${accountTimezone}`);
    }

    const bookingEndDateTime = bookingStartDateTime.plus({ minutes: service.duration });
    const end_time = bookingEndDateTime.setZone(accountTimezone).toFormat('HH:mm');

    const startAtUTC = bookingStartDateTime.toUTC().toJSDate();
    const endAtUTC = bookingEndDateTime.toUTC().toJSDate();

    const timeOverlapQuery = {
        where: {
            provider_uuid: service.account_uuid,
            OR: [
                {
                    AND: [
                        { start_at: { lte: startAtUTC } },
                        { end_at: { gt: startAtUTC } }
                    ]
                },
                {
                    AND: [
                        { start_at: { lt: endAtUTC } },
                        { end_at: { gte: endAtUTC } }
                    ]
                },
                {
                    AND: [
                        { start_at: { gte: startAtUTC } },
                        { end_at: { lte: endAtUTC } }
                    ]
                }
            ]
        },
    };

    const slotCountQuery = service.slots && service.slots > 0 ? {
        where: {
            provider_uuid: service.account_uuid,
            service_uuid: service.uuid,
            OR: [
                {
                    AND: [
                        { start_at: { lte: startAtUTC } },
                        { end_at: { gt: startAtUTC } }
                    ]
                },
                {
                    AND: [
                        { start_at: { lt: endAtUTC } },
                        { end_at: { gte: endAtUTC } }
                    ]
                },
                {
                    AND: [
                        { start_at: { gte: startAtUTC } },
                        { end_at: { lte: endAtUTC } }
                    ]
                }
            ]
        },
    } : null;

    return {
        timeOverlapQuery,
        slotCountQuery,
        end_time
    };
}

export const bookingFeesUtils = (price: number, plan: string): BookingFees => {
    return {
        platform_stripe_fee_amount: Math.round((price * 100) * (BookingFeesConfig.platform_fees.free)),
        platform_fee_amount: price * BookingFeesConfig.platform_fees[plan],
        stripe_fee_amount: price * BookingFeesConfig.stripe_fee,
        payout_amount: price - (price * BookingFeesConfig.stripe_fee) - (price * BookingFeesConfig.platform_fees[plan]),
    };
}


export const isPastBooking = (date: string, startTime: string, timezone: string = 'UTC') => {
    const bookingDateTime = DateTime.fromFormat(`${date} ${startTime}`, 'yyyy-MM-dd HH:mm', { zone: timezone });
    const now = DateTime.now().setZone(timezone);

    return bookingDateTime < now;
}
