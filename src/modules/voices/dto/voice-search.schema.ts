import { z } from 'zod';

export const VoiceSearchSchema = z.object({
    category: z.string().optional(),
    gender: z.string().optional(),
    accent: z.string().optional(),
    age: z.string().optional(),
    language: z.string().optional(),
    search: z.string().optional(),
    page_size: z.string().optional().transform((val) => val ? parseInt(val, 10) : 30),
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    sort: z.string().optional(),
});

export type VoiceSearchType = z.infer<typeof VoiceSearchSchema>;

