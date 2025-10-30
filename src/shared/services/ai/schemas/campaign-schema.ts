import { z } from 'zod';

export const CampaignEmailSchema = z.object({
    content: z.string(),
    subject: z.string().optional(),
});

export const CampaignSmsSchema = z.object({
    content: z.string(),
});

export type CampaignEmailType = z.infer<typeof CampaignEmailSchema>;
export type CampaignSmsType = z.infer<typeof CampaignSmsSchema>;