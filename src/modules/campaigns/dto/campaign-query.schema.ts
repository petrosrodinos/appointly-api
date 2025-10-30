import { CampaignType, MessageChannel, SegmentType } from "generated/prisma";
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

export const GenerateCampaignContentQuerySchema = z.object({
    title: z.string(),
    description: z.string().optional(),
    channel: z.nativeEnum(MessageChannel),
    type: z.nativeEnum(CampaignType),
});


export type GenerateCampaignContentQueryType = z.infer<typeof GenerateCampaignContentQuerySchema>;
export type CustomerSegmentQueryType = z.infer<typeof CustomerSegmentQuerySchema>;