import { z } from 'zod';

export const RatingQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    provider_uuid: z.string().optional(),
    client_uuid: z.string().optional(),
    booking_uuid: z.string().optional(),
    service_uuid: z.string().optional(),
    order_by: z.enum(['created_at', 'total', 'punctuality', 'friendliness', 'professionalism', 'experience', 'trustworthiness']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export type RatingQueryType = z.infer<typeof RatingQuerySchema>;

