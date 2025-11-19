import { z } from 'zod';

export const VoiceSearchSchema = z.object({
    category: z.string().optional(),
    gender: z.string().optional(),
    accent: z.string().optional(),
    age: z.string().optional(),
    language: z.string().optional(),
    search: z.string().optional(),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 30),
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    sort: z.string().optional(),
});

export const UsersVoicesSearchSchema = z.object({
    is_default: z.string().optional().transform((val) => val === 'true'),
});


export type UsersVoicesSearchType = z.infer<typeof UsersVoicesSearchSchema>;
export type VoiceSearchType = z.infer<typeof VoiceSearchSchema>;
