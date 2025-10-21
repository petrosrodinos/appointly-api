import { SmsIntegrationModule } from '@/integrations/notifications/sms/sms.module';
import { Logger, Module } from '@nestjs/common';
import { BookingSmsService } from './services/booking-sms.service';
import { ChatMessageSmsService } from './services/chat-message-sms.service';

@Module({
    imports: [SmsIntegrationModule],
    providers: [BookingSmsService, ChatMessageSmsService, Logger],
    exports: [BookingSmsService, ChatMessageSmsService],
})
export class SmsServiceModule { }