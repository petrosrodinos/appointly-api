import { z } from 'zod';
import { ChatType } from 'generated/prisma';

export const ChatQuerySchema = z.object({
    page: z.coerce.number().optional().default(1),
    limit: z.coerce.number().optional().default(10),
    search: z.string().optional(),
    type: z.nativeEnum(ChatType).optional(),
});

export type ChatQueryType = z.infer<typeof ChatQuerySchema>;

export const ChatMessageQuerySchema = z.object({
    page: z.coerce.number().optional().default(1),
    limit: z.coerce.number().optional().default(50),
    chat_uuid: z.string(),
});

export type ChatMessageQueryType = z.infer<typeof ChatMessageQuerySchema>;

