import { Processor, WorkerHost, OnWorkerEvent } from "@nestjs/bullmq";
import { MESSAGE_QUEUE } from "./campaign.constants";
import { Job } from "bullmq";
import { CampaignMessageData } from "@/shared/services/campaigns/interfaces/campaign-message.interfaces";
import { CampaignMessageEmailService } from "@/shared/services/email/services/campaign-message-email.service";
import { CampaignMessageSmsService } from "@/shared/services/sms/services/campaign-message-sms.service";
import { CampaignMessageCallService } from "@/shared/services/call/services/campaign-message-call.service";
import { MessageChannel } from "generated/prisma";
import { CampaignStatsService } from "./campaign-stats.service";
import { Logger } from "@nestjs/common";

@Processor(MESSAGE_QUEUE, {
    concurrency: 10,
    limiter: {
        max: 20,
        duration: 1000,
    },
})
export class CampaignProcessor extends WorkerHost {
    private readonly logger = new Logger(CampaignProcessor.name);

    constructor(
        private readonly emailService: CampaignMessageEmailService,
        private readonly smsService: CampaignMessageSmsService,
        private readonly callService: CampaignMessageCallService,
        private readonly campaignStatsService: CampaignStatsService,
    ) {
        super();
    }

    async process(job: Job): Promise<{ campaign_uuid: string }> {
        const messageData: CampaignMessageData = job.data.messageData;

        switch (messageData.channel) {
            case MessageChannel.EMAIL:
                await this.emailService.sendCampaignMessage(messageData);
                break;
            case MessageChannel.SMS:
                await this.smsService.sendCampaignMessage(messageData);
                break;
            case MessageChannel.CALL:
                await this.callService.sendCampaignMessage(messageData, {
                    unique_content: false,
                });
                break;
        }

        return { campaign_uuid: messageData.campaign_uuid };
    }

    @OnWorkerEvent('completed')
    async onCompleted(job: Job, result: { campaign_uuid: string }): Promise<void> {
        try {
            await this.campaignStatsService.incrementSentCount(result.campaign_uuid);
            await this.campaignStatsService.checkAndCompleteCampaign(result.campaign_uuid);
        } catch (error) {
            this.logger.error(`Failed to update campaign stats on completion: ${error.message}`);
        }
    }

    @OnWorkerEvent('failed')
    async onFailed(job: Job): Promise<void> {
        try {
            const messageData: CampaignMessageData = job.data.messageData;
            await this.campaignStatsService.incrementFailedCount(messageData.campaign_uuid);
            await this.campaignStatsService.checkAndCompleteCampaign(messageData.campaign_uuid);
        } catch (error) {
            this.logger.error(`Failed to update campaign stats on failure: ${error.message}`);
        }
    }
}
