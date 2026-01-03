import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CampaignStatus } from 'generated/prisma';

@Injectable()
export class CampaignStatsService {
    constructor(private readonly prisma: PrismaService) { }

    async incrementSentCount(campaignUuid: string): Promise<void> {
        await this.prisma.campaign.update({
            where: { uuid: campaignUuid },
            data: {
                sent_count: { increment: 1 },
                delivered_count: { increment: 1 },
            },
        });
    }

    async incrementFailedCount(campaignUuid: string): Promise<void> {
        await this.prisma.campaign.update({
            where: { uuid: campaignUuid },
            data: {
                failed_count: { increment: 1 },
            },
        });
    }

    async setCampaignSending(campaignUuid: string, totalCount: number): Promise<void> {
        await this.prisma.campaign.update({
            where: { uuid: campaignUuid },
            data: {
                status: CampaignStatus.SENDING,
                to_sent_count: totalCount,
                sent_count: 0,
                delivered_count: 0,
                failed_count: 0,
            },
        });
    }

    async checkAndCompleteCampaign(campaignUuid: string): Promise<void> {
        const campaign = await this.prisma.campaign.findUnique({
            where: { uuid: campaignUuid },
            select: {
                to_sent_count: true,
                sent_count: true,
                failed_count: true,
                status: true,
            },
        });

        if (!campaign || campaign.status === CampaignStatus.COMPLETED) {
            return;
        }

        const processedCount = campaign.sent_count + campaign.failed_count;

        if (processedCount >= campaign.to_sent_count) {
            await this.prisma.campaign.update({
                where: { uuid: campaignUuid },
                data: {
                    status: CampaignStatus.COMPLETED,
                    enabled: true,
                },
            });
        }
    }
}

