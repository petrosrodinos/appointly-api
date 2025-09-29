import { z } from 'zod';
import { AnalyticsEventType } from 'generated/prisma';

const AnalyticsEventQuerySchema = z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
    provider_uuid: z.string().optional(),
    service_uuid: z.string().optional(),
    booking_uuid: z.string().optional(),
    type: z.nativeEnum(AnalyticsEventType).optional(),
    start_date: z.string().datetime().optional(),
    end_date: z.string().datetime().optional(),
    sort_by: z.enum(['created_at', 'updated_at', 'type']).default('created_at'),
    sort_order: z.enum(['asc', 'desc']).default('desc'),
});

export type AnalyticsEventQueryType = z.infer<typeof AnalyticsEventQuerySchema>;
export { AnalyticsEventQuerySchema };
