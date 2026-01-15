import { z } from 'zod';

export const FeatureFlagQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    enabled: z.string().transform((val) => val === "true").optional(),
    maintenance: z.string().transform((val) => val === "true").optional(),
    order_by: z.enum(['created_at', 'updated_at', 'key', 'name']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type FeatureFlagQueryType = z.infer<typeof FeatureFlagQuerySchema>;
