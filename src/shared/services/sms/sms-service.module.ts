import { SmsIntegrationModule } from '@/integrations/notifications/sms/sms.module';
import { Logger, Module } from '@nestjs/common';
import { BookingSmsService } from './services/booking-sms.service';
import { ChatMessageSmsService } from './services/chat-message-sms.service';
import { CampaignMessageSmsService } from './services/campaign-message-sms.service';

@Module({
    imports: [SmsIntegrationModule],
    providers: [BookingSmsService, ChatMessageSmsService, CampaignMessageSmsService, Logger],
    exports: [BookingSmsService, ChatMessageSmsService, CampaignMessageSmsService],
})
export class SmsServiceModule { }