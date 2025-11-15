import { Module } from "@nestjs/common";
import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';
import { ChatMessageCallService } from "./services/chat-message.service";
import { ElevenlabsModule } from "@/integrations/elevenlabs/elevenlabs.module";
import { Logger } from "@nestjs/common";
import { AppCacheModule } from "../cache/cache.module";

@Module({
    imports: [TwillioModule, ElevenlabsModule, AppCacheModule],
    providers: [ChatMessageCallService, Logger],
    exports: [ChatMessageCallService],
})
export class CallServiceModule { }