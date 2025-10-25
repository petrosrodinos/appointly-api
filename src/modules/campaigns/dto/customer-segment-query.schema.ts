import { MessageChannel, SegmentType } from "generated/prisma";
import { z } from "zod";

export const CustomerSegmentQuerySchema = z.object({
    channel: z.nativeEnum(MessageChannel),
    segment_type: z.nativeEnum(SegmentType)
});

export type CustomerSegmentQueryType = z.infer<typeof CustomerSegmentQuerySchema>;