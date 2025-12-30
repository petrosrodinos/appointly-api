import { z } from 'zod';

export const ProviderEmployeeQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    order_by: z.enum(['created_at', 'first_name', 'last_name', 'bookings_count', 'bookings_amount']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type ProviderEmployeeQueryType = z.infer<typeof ProviderEmployeeQuerySchema>;

