import { z } from 'zod';
import { CreditsUsageType } from 'generated/prisma';

export const CreditsUsageQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    type: z.nativeEnum(CreditsUsageType).optional(),
    order_by: z.enum(['created_at', 'amount', 'type']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export type CreditsUsageQueryType = z.infer<typeof CreditsUsageQuerySchema>;