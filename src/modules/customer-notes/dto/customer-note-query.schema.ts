import { z } from 'zod';
import { NoteType, NoteImportance } from 'generated/prisma';

export const CustomerNoteQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    customer_uuid: z.string().uuid().optional(),
    type: z.nativeEnum(NoteType).optional(),
    importance: z.nativeEnum(NoteImportance).optional(),
    pinned: z.string().optional(),
    private: z.string().optional(),
    order_by: z.enum(['created_at', 'updated_at', 'title', 'type', 'importance']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CustomerNoteQueryType = z.infer<typeof CustomerNoteQuerySchema>;
