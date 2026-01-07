import { DateTime } from 'luxon';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto } from '../dto/create-booking.dto';
import { Booking, Service, DurationUnit } from 'generated/prisma';
import { BookingFees as BookingFeesConfig } from '@/shared/config/booking-fees';
import { BookingFees } from '../interfaces/booking.interface';
import { UpdateBookingDto } from '../dto/update-booking.dto';

export const convertDurationToMinutes = (duration: number, unit?: DurationUnit): number => {
    if (!unit || unit === DurationUnit.MINUTES) {
        return duration;
    }
    switch (unit) {
        case DurationUnit.HOURS:
            return duration * 60;
        case DurationUnit.DAYS:
            return duration * 24 * 60;
        case DurationUnit.WEEKS:
            return duration * 7 * 24 * 60;
        case DurationUnit.MONTHS:
            return duration * 30 * 24 * 60;
        case DurationUnit.YEARS:
            return duration * 365 * 24 * 60;
        default:
            return duration;
    }
};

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

    if (service.max_booking_date) {
        const maxBookingDateInProviderTz = DateTime.fromISO(service.max_booking_date, { zone: accountTimezone }).endOf('day');
        if (bookingStartDateTime.startOf('day') > maxBookingDateInProviderTz) {
            throw new Error('Cannot create booking for a date after the service maximum booking date');
        }
    }

    const serviceDurationInMinutes = convertDurationToMinutes(service.duration, service.duration_unit);
    const bookingEndDateTime = bookingStartDateTime.plus({ minutes: serviceDurationInMinutes });
    const end_time = bookingEndDateTime.setZone(accountTimezone).toFormat('HH:mm');

    const startAtUTC = bookingStartDateTime.toUTC().toJSDate();
    const endAtUTC = bookingEndDateTime.toUTC().toJSDate();

    const timeOverlapQuery = {
        where: {
            provider_uuid: service.account_uuid,
            ...(createBookingDto.employee_uuid && { employee_uuid: createBookingDto.employee_uuid }),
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
            ...(createBookingDto.employee_uuid && { employee_uuid: createBookingDto.employee_uuid }),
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

export const updateBookingOverlapQuery = (
    uuid: string,
    updateBookingDto: UpdateBookingDto,
    account_uuid: string,
    booking: Booking,
    service: Service,
) => {
    const accountTimezone = booking.provider_timezone || 'UTC';

    const bookingStartDateTime = DateTime.fromFormat(
        `${updateBookingDto.date} ${updateBookingDto.start_time}`,
        'yyyy-MM-dd HH:mm',
        { zone: accountTimezone }
    );

    if (!bookingStartDateTime.isValid) {
        throw new Error(`Invalid date/time: ${updateBookingDto.date} ${updateBookingDto.start_time} in timezone ${accountTimezone}`);
    }

    if (service.max_booking_date) {
        const maxBookingDateInProviderTz = DateTime.fromISO(service.max_booking_date, { zone: accountTimezone }).endOf('day');
        if (bookingStartDateTime.startOf('day') > maxBookingDateInProviderTz) {
            throw new Error('Cannot create booking for a date after the service maximum booking date');
        }
    }

    const serviceDurationInMinutes = convertDurationToMinutes(service.duration, service.duration_unit);
    const bookingEndDateTime = bookingStartDateTime.plus({ minutes: serviceDurationInMinutes });

    const startAtUTC = bookingStartDateTime.toUTC().toJSDate();
    const endAtUTC = bookingEndDateTime.toUTC().toJSDate();

    const employeeUuid = updateBookingDto.employee_uuid || booking.employee_uuid;
    const timeOverlapQuery = {
        where: {
            uuid: { not: uuid },
            ...(employeeUuid && { employee_uuid: employeeUuid }),
            AND: [
                {
                    OR: [
                        { provider_uuid: account_uuid },
                        { client_uuid: account_uuid },
                    ]
                },
                {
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
                }
            ]
        },
    };

    const slotCountQuery = {
        where: {
            uuid: { not: uuid },
            provider_uuid: account_uuid,
            service_uuid: booking.service_uuid,
            ...(employeeUuid && { employee_uuid: employeeUuid }),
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

    return {
        timeOverlapQuery,
        slotCountQuery,
    };
}

export const bookingFeesUtils = (price: number, plan: string): BookingFees => {
    return {
        platform_stripe_fee_amount: Math.round((price * 100) * (BookingFeesConfig.platform_fees[plan])),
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
