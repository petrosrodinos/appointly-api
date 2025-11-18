import { PrismaService } from "@/core/databases/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { CampaignMessageUtils } from "../utils/campaign-message.utils";
import { SendBulkCampaignMessagesDto } from "../interfaces/campaign-message.interfaces";

@Injectable()
export class CampaignsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {

    }

    async generateCampaignMessages({ content, provider, recipients, subject, campaign_uuid, voice_id }: SendBulkCampaignMessagesDto) {

        // const serviceUuidTags = CampaignMessageUtils.extractUuidTags(content);

        // const services = await this.prisma.service.findMany({
        //     where: {
        //         uuid: {
        //             in: serviceUuidTags,
        //         },
        //     },
        // });

        // const serviceMap = new Map(services.map(s => [s.uuid, s]));

        const campaignMessageData = recipients.map((r) => CampaignMessageUtils.buildCampaignMessageData({
            content: content,
            provider: provider,
            recipient: r,
            campaign_uuid: campaign_uuid,
            subject: subject,
            voice_id: voice_id,
            // serviceMap: serviceMap,
        }));

        return campaignMessageData;
    }
}