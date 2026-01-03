import { Injectable } from "@nestjs/common";
import { MESSAGE_QUEUE, SEND_MESSAGE } from "./campaign.constants";
import { Queue } from "bullmq";
import { InjectQueue } from "@nestjs/bullmq";
import { CampaignMessageData } from "@/shared/services/campaigns/interfaces/campaign-message.interfaces";

@Injectable()
export class CampaignDispatcher {
    constructor(
        @InjectQueue(MESSAGE_QUEUE)
        private readonly messageQueue: Queue,
    ) { }

    async dispatch(campaignMessageData: CampaignMessageData[]) {
        for (const messageData of campaignMessageData) {
            await this.messageQueue.add(
                SEND_MESSAGE,
                {
                    messageData: messageData,
                },
                {
                    jobId: `campaign:${messageData.campaign_uuid}:${messageData.recipient.uuid}`,
                    attempts: 5,
                    backoff: {
                        type: 'exponential',
                        delay: 3000,
                    },
                    removeOnComplete: true,
                },
            );
        }
    }
}
