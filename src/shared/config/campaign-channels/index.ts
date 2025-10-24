import { MessageChannel } from "generated/prisma";

export const CAMPAIGN_CHANNEL_COSTS = {
    [MessageChannel.EMAIL]: 0.01,
    [MessageChannel.SMS]: 0.05,
    [MessageChannel.WHATSAPP]: 0.03,
    [MessageChannel.PUSH_NOTIFICATION]: 0.001,
    [MessageChannel.IN_APP_NOTIFICATION]: 0.0001,
} as const;
