import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class CallsService {

  constructor(
    private readonly prisma: PrismaService,
  ) { }

  async handleCampaignCallWebhook(webhookData: any, campaign_uuid: string) {
    try {

      const campaign = await this.prisma.campaign.findUnique({
        where: { uuid: campaign_uuid },
      });

      if (!campaign) {
        return false;
      }

      const callSid = webhookData.CallSid;
      const callStatus = webhookData.CallStatus;
      const callDirection = webhookData.Direction;
      const recordingStatus = webhookData.RecordingStatus;

      const webhookEvent = {
        call_sid: callSid,
        call_status: callStatus,
        direction: callDirection,
        recording_status: recordingStatus,
      };

      console.log(webhookEvent);

      return true;

    } catch (error) {
      throw error;
    }
  }

}
