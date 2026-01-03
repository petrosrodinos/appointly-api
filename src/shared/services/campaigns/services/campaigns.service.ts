import { PrismaService } from "@/core/databases/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { CampaignMessageUtils } from "../utils/campaign-message.utils";
import { CampaignMessageData, SendBulkCampaignMessagesDto } from "../interfaces/campaign-message.interfaces";
import { SanitizeHtmlUtils } from "@/shared/utils/sanitize-html/sanitize-html.utils";

@Injectable()
export class CampaignsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {

    }

    generateCampaignMessages({ campaign, recipients, voice_id }: SendBulkCampaignMessagesDto): CampaignMessageData[] {

        // const serviceUuidTags = CampaignMessageUtils.extractUuidTags(content);

        // const services = await this.prisma.service.findMany({
        //     where: {
        //         uuid: {
        //             in: serviceUuidTags,
        //         },
        //     },
        // });

        // const serviceMap = new Map(services.map(s => [s.uuid, s]));

        const safeHtml = SanitizeHtmlUtils.sanitizeHtmlCampaignContent(campaign.content);

        campaign.content = safeHtml;

        const campaignMessageData = recipients.map((r) => CampaignMessageUtils.buildCampaignMessageData({
            recipient: r,
            voice_id: voice_id,
            campaign: campaign,
            // serviceMap: serviceMap,
        }));

        return campaignMessageData;
    }
}