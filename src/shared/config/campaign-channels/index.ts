import { CampaignChannel } from "generated/prisma";

export const CAMPAIGN_CHANNEL_COSTS = {
    [CampaignChannel.EMAIL]: 0.01,
    [CampaignChannel.SMS]: 0.05,
    [CampaignChannel.WHATSAPP]: 0.03,
    [CampaignChannel.PUSH_NOTIFICATION]: 0.001,
    [CampaignChannel.IN_APP_NOTIFICATION]: 0.0001,
} as const;
