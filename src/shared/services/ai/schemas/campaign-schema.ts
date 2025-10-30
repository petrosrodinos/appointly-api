import { z } from 'zod';

export const CampaignEmailSchema = z.object({
    content: z.string(),
    subject: z.string().optional(),
});

export type CampaignEmailType = z.infer<typeof CampaignEmailSchema>;