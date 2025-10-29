import { z } from 'zod';

export const FaqSchema = z.object({
    question: z.string(),
    answer: z.string(),
})