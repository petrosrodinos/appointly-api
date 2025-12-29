import { z } from 'zod';
import { MessageChannel } from 'generated/prisma';

export const MessageTemplatesQuerySchema = z.object({
    channel: z.nativeEnum(MessageChannel).optional(),
    search: z.string().optional(),
    order_by: z.enum(['created_at', 'updated_at', 'name']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
});

export type MessageTemplatesQueryType = z.infer<typeof MessageTemplatesQuerySchema>;

