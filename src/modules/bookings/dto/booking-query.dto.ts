import { z } from 'zod';
import { BookingStatuses } from '../interfaces/booking.interface';

export const BookingQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    status: z.nativeEnum(BookingStatuses).optional(),
    client_uuid: z.string().optional(),
    service_uuid: z.string().optional(),
    employee_uuid: z.string().optional(),
    start_time: z.string().optional(),
    end_time: z.string().optional(),
    time_from: z.string().optional(),
    time_to: z.string().optional(),
    date: z.string().optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    search: z.string().optional(),
    order_by: z.enum(['created_at', 'date', 'start_time', 'price', 'duration', 'date_time']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export const BookingsChartQuerySchema = z.object({
    interval: z.enum(['day', 'week', 'month', 'year']).optional().default('day'),
    service_uuid: z.string().optional()
});

export const ClientBookingsQuerySchema = z.object({
    client_uuid: z.string(),
    provider_uuid: z.string().optional(),
    with_ratings: z.string().optional().transform((val) => val === 'true'),
});

export const ServiceAvailabilityQuerySchema = z.object({
    service_uuid: z.string(),
    date: z.string(),
    employee_uuid: z.string().optional(),
    client_timezone: z.string().optional(),
});

export type ClientBookingsQueryType = z.infer<typeof ClientBookingsQuerySchema>;
export type BookingsChartQueryType = z.infer<typeof BookingsChartQuerySchema>;
export type BookingQueryType = z.infer<typeof BookingQuerySchema>;
export type ServiceAvailabilityQueryType = z.infer<typeof ServiceAvailabilityQuerySchema>;
