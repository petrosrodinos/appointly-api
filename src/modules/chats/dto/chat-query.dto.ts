import { z } from 'zod';
import { ChatType } from 'generated/prisma';

export const ChatQuerySchema = z.object({
    page: z.coerce.number().optional().default(1),
    limit: z.coerce.number().optional().default(10),
    search: z.string().optional(),
    type: z.nativeEnum(ChatType).optional(),
});


export const ChatMessageQuerySchema = z.object({
    page: z.coerce.number().optional().default(1),
    limit: z.coerce.number().optional().default(50),
});

export const ClientChatMessageQuerySchema = z.object({
    client_uuid: z.string(),
    provider_uuid: z.string(),
    include_messages: z.string().optional().transform((val) => val === 'true'),
});

export type ChatMessageQueryType = z.infer<typeof ChatMessageQuerySchema>;
export type ChatQueryType = z.infer<typeof ChatQuerySchema>;
export type ClientChatMessageQueryType = z.infer<typeof ClientChatMessageQuerySchema>;

