import { BullModule } from "@nestjs/bullmq";
import { CAMPAIGN_QUEUE, MESSAGE_QUEUE } from "./campaign.constants";
import { Module } from "@nestjs/common";
import { CampaignDispatcher } from "./campaign.dispatcher";
import { CampaignProcessor } from "./campaign.processor";
import { CampaignStatsService } from "./campaign-stats.service";
import { EmailServiceModule } from "@/shared/services/email/email-service.module";
import { SmsServiceModule } from "@/shared/services/sms/sms-service.module";
import { CallServiceModule } from "@/shared/services/call/call-service.module";
import { PrismaModule } from "@/core/databases/prisma/prisma.module";

@Module({
    imports: [
        BullModule.registerQueue(
            { name: CAMPAIGN_QUEUE },
            { name: MESSAGE_QUEUE },
        ),
        EmailServiceModule,
        SmsServiceModule,
        CallServiceModule,
        PrismaModule,
    ],
    providers: [CampaignDispatcher, CampaignProcessor, CampaignStatsService],
    exports: [CampaignDispatcher, CampaignStatsService],
})
export class CampaignBackgroundModule { }
