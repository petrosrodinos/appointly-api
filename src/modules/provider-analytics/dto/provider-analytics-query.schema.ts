import { z } from 'zod';

export const ProviderAnalyticsQuerySchema = z.object({
    account_uuid: z.string().optional(),
    skip_last_updated: z.boolean().optional(),
}).strict();

export type ProviderAnalyticsQuery = z.infer<typeof ProviderAnalyticsQuerySchema>;