import { CampaignType, MessageChannel, CampaignStatus, SegmentType } from 'generated/prisma';
import { z } from "zod";

export const CustomerSegmentQuerySchema = z.object({
    channel: z.nativeEnum(MessageChannel),
    segment_type: z.nativeEnum(SegmentType),
    months_ago: z.string().optional().default("1").transform((val) => parseInt(val)),
    weeks_ago: z.string().optional().default("2").transform((val) => parseInt(val)),
    bookings: z.string().optional().default("5").transform((val) => parseInt(val)),
    total_amount: z.string().optional().default("500").transform((val) => parseInt(val)),
    high_rating: z.string().optional().default("4").transform((val) => parseInt(val)),
    low_rating: z.string().optional().default("3").transform((val) => parseInt(val)),
});

export const CampaignQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    status: z.nativeEnum(CampaignStatus).optional(),
    type: z.nativeEnum(CampaignType).optional(),
    channel: z.nativeEnum(MessageChannel).optional(),
    segment_type: z.nativeEnum(SegmentType).optional(),
    service_uuid: z.string().optional(),
    search: z.string().optional(),
    recurring: z.string().optional().transform((val) => val === 'true'),
    order_by: z.enum(['created_at', 'name', 'send_at', 'sent_count', 'delivered_count', 'opened_count', 'clicked_count']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export const GenerateCampaignContentQuerySchema = z.object({
    title: z.string(),
    description: z.string().optional(),
    channel: z.nativeEnum(MessageChannel),
    type: z.nativeEnum(CampaignType).or(z.literal('')).optional(),
    language: z.string().optional().default('en'),
});


export type CampaignQueryType = z.infer<typeof CampaignQuerySchema>;
export type GenerateCampaignContentQueryType = z.infer<typeof GenerateCampaignContentQuerySchema>;
export type CustomerSegmentQueryType = z.infer<typeof CustomerSegmentQuerySchema>;