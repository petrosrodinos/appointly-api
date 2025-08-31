import { z } from 'zod';

export const Schema = z.object({
    name: z.string().describe('The name of the user'),
});

export type Schema = z.infer<typeof Schema>;