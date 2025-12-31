import { z } from 'zod';

export const ClosurePeriodQuerySchema = z.object({
    service_uuid: z.string().uuid().optional(),
    account_uuid: z.string().uuid().optional(),
    description: z.string().optional(),
    enabled: z.string().transform((val) => val === 'true').optional(),
    periods: z.enum(['active', 'upcoming', 'ended']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export type ClosurePeriodQueryType = z.infer<typeof ClosurePeriodQuerySchema>;
