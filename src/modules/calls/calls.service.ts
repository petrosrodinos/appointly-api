import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class CallsService {

  constructor(
    private readonly prisma: PrismaService,
  ) { }

  async handleCampaignCallWebhook(webhookData: any, campaign_uuid: string) {

    try {

      const callStatus = webhookData.CallStatus;

      if (callStatus === 'in-progress') {

        await this.prisma.campaign.updateMany({
          where: { uuid: campaign_uuid },
          data: {
            opened_count: {
              increment: 1
            }
          }
        });

      }

      if (callStatus === 'ringing') {

        await this.prisma.campaign.updateMany({
          where: { uuid: campaign_uuid },
          data: {
            delivered_count: {
              increment: 1
            }
          }
        });

      }


      return true;

    } catch (error) {
      throw error;
    }
  }

}
