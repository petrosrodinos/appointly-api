import { z } from 'zod';

export const FaqQuerySchema = z.object({
    account_uuid: z.string(),
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    order_by: z.enum(['created_at', 'updated_at', 'order']).optional().default('order'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type FaqQueryType = z.infer<typeof FaqQuerySchema>;
