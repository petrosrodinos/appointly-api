import { z } from 'zod';

export const OpeningHourQuerySchema = z.object({
    account_uuid: z.string().uuid().optional(),
    service_uuid: z.string().uuid().optional(),
});

export type OpeningHourQueryType = z.infer<typeof OpeningHourQuerySchema>;