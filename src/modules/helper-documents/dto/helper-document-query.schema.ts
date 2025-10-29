import { z } from 'zod';

export const HelperDocumentQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    document_uuid: z.string().uuid().optional(),
    order_by: z.enum(['created_at', 'updated_at']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type HelperDocumentQueryType = z.infer<typeof HelperDocumentQuerySchema>;
