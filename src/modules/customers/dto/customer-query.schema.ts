import { z } from 'zod';

export const CustomerQuerySchema = z.object({
    client_uuid: z.string().optional(),
    page: z.number().min(1).optional().default(1),
    limit: z.number().min(1).max(100).optional().default(10),
    search: z.string().optional(),
});

export type CustomerQueryType = z.infer<typeof CustomerQuerySchema>;
