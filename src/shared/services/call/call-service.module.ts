import { Module } from "@nestjs/common";
import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';
import { ChatMessageCallService } from "./services/chat-message-call.service";
import { ElevenlabsModule } from "@/integrations/elevenlabs/elevenlabs.module";
import { Logger } from "@nestjs/common";
import { AppCacheModule } from "../cache/cache.module";
import { CampaignMessageCallService } from "./services/campaign-message-call.service";
import { CampaignsModule } from "../campaigns/campaigns.module";

@Module({
    imports: [TwillioModule, ElevenlabsModule, AppCacheModule, CampaignsModule],
    providers: [ChatMessageCallService, Logger, CampaignMessageCallService],
    exports: [ChatMessageCallService, CampaignMessageCallService],
})
export class CallServiceModule { }