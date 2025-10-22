import { z } from 'zod';
import { CampaignType, CampaignChannel, CampaignStatus, SegmentType } from 'generated/prisma';

export const CampaignQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    status: z.nativeEnum(CampaignStatus).optional(),
    type: z.nativeEnum(CampaignType).optional(),
    channel: z.nativeEnum(CampaignChannel).optional(),
    segment_type: z.nativeEnum(SegmentType).optional(),
    service_uuid: z.string().optional(),
    search: z.string().optional(),
    recurring: z.string().optional().transform((val) => val === 'true'),
    order_by: z.enum(['created_at', 'name', 'send_at', 'sent_count', 'delivered_count', 'opened_count', 'clicked_count']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export type CampaignQueryType = z.infer<typeof CampaignQuerySchema>;

