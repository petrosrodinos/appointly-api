import { Processor, WorkerHost } from "@nestjs/bullmq";
import { MESSAGE_QUEUE } from "./campaign.constants";
import { Job } from "bullmq";
import { CampaignMessageData } from "@/shared/services/campaigns/interfaces/campaign-message.interfaces";
import { CampaignMessageEmailService } from "@/shared/services/email/services/campaign-message-email.service";
import { CampaignMessageSmsService } from "@/shared/services/sms/services/campaign-message-sms.service";
import { CampaignMessageCallService } from "@/shared/services/call/services/campaign-message-call.service";
import { MessageChannel } from "generated/prisma";

@Processor(MESSAGE_QUEUE, {
    concurrency: 10,
    limiter: {
        max: 20,
        duration: 1000,
    },
})
export class CampaignProcessor extends WorkerHost {
    constructor(
        private readonly emailService: CampaignMessageEmailService,
        private readonly smsService: CampaignMessageSmsService,
        private readonly callService: CampaignMessageCallService,
    ) {
        super();
    }

    async process(job: Job): Promise<void> {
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
    }
}
