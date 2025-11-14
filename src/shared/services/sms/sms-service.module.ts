import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';
import { Logger, Module } from '@nestjs/common';
import { BookingSmsService } from './services/booking-sms.service';
import { ChatMessageSmsService } from './services/chat-message-sms.service';
import { CampaignMessageSmsService } from './services/campaign-message-sms.service';
import { CampaignsModule } from '../campaigns/campaigns.module';

@Module({
    imports: [TwillioModule, CampaignsModule],
    providers: [BookingSmsService, ChatMessageSmsService, CampaignMessageSmsService, Logger],
    exports: [BookingSmsService, ChatMessageSmsService, CampaignMessageSmsService],
})
export class SmsServiceModule { }