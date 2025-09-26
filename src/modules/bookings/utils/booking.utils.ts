import { DateTime } from 'luxon';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto } from '../dto/create-booking.dto';
import { Service } from 'generated/prisma';
import { BookingFees as BookingFeesConfig } from '@/shared/config/booking-fees';
import { BookingFees } from '../interfaces/booking.interface';

export const bookingOverlapQuery = (
    createBookingDto: CreateBookingFromProviderDto | CreateBookingFromClientDto,
    service: Service,
    date: string,
) => {
    const startTime = DateTime.fromFormat(createBookingDto.start_time, 'HH:mm');
    const endTime = startTime.plus({ minutes: service.duration });
    const end_time = endTime.toFormat('HH:mm');

    const timeOverlapQuery = {
        where: {
            provider_uuid: service.account_uuid,
            date,
            OR: [
                {
                    AND: [
                        { start_time: { lte: createBookingDto.start_time } },
                        { end_time: { gt: createBookingDto.start_time } }
                    ]
                },
                {
                    AND: [
                        { start_time: { lt: end_time } },
                        { end_time: { gte: end_time } }
                    ]
                },
                {
                    AND: [
                        { start_time: { gte: createBookingDto.start_time } },
                        { end_time: { lte: end_time } }
                    ]
                }
            ]
        },
    };

    const slotCountQuery = service.slots && service.slots > 0 ? {
        where: {
            provider_uuid: service.account_uuid,
            date,
            service_uuid: service.uuid,
            OR: [
                {
                    AND: [
                        { start_time: { lte: createBookingDto.start_time } },
                        { end_time: { gt: createBookingDto.start_time } }
                    ]
                },
                {
                    AND: [
                        { start_time: { lt: end_time } },
                        { end_time: { gte: end_time } }
                    ]
                },
                {
                    AND: [
                        { start_time: { gte: createBookingDto.start_time } },
                        { end_time: { lte: end_time } }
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


export const isPastBooking = (date: string, startTime: string) => {
    return DateTime.fromISO(date).startOf('day') < DateTime.now().startOf('day') && DateTime.fromISO(startTime) < DateTime.now();
}
