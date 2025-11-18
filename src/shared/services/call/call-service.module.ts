import { Module } from "@nestjs/common";
import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';
import { ChatMessageCallService } from "./services/chat-message-call.service";
import { ElevenlabsModule } from "@/integrations/elevenlabs/elevenlabs.module";
import { Logger } from "@nestjs/common";
import { AppCacheModule } from "../cache/cache.module";
import { CampaignsService } from "../campaigns/services/campaigns.service";
import { CampaignMessageCallService } from "./services/campaign-message-call.service";

@Module({
    imports: [TwillioModule, ElevenlabsModule, AppCacheModule],
    providers: [ChatMessageCallService, Logger, CampaignsService, CampaignMessageCallService],
    exports: [ChatMessageCallService, CampaignMessageCallService],
})
export class CallServiceModule { }