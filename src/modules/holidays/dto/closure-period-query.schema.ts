import { z } from 'zod';

export const ClosurePeriodQuerySchema = z.object({
    service_uuid: z.string().uuid().optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    description: z.string().optional(),
});

export type ClosurePeriodQueryType = z.infer<typeof ClosurePeriodQuerySchema>;
