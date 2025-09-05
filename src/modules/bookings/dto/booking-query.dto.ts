import { z } from 'zod';
import { BookingStatuses } from '../interfaces/booking.interface';

export const BookingQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    status: z.nativeEnum(BookingStatuses).optional(),
    provider_uuid: z.string().optional(),
    client_uuid: z.string().optional(),
    service_uuid: z.string().optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    search: z.string().optional(),
});

export type BookingQueryType = z.infer<typeof BookingQuerySchema>;
