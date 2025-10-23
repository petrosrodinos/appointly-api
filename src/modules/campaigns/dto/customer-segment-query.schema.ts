import { CampaignChannel, SegmentType } from "generated/prisma";
import { z } from "zod";

export const CustomerSegmentQuerySchema = z.object({
    message_channel: z.nativeEnum(CampaignChannel),
    segment_type: z.nativeEnum(SegmentType)
});

export type CustomerSegmentQueryType = z.infer<typeof CustomerSegmentQuerySchema>;