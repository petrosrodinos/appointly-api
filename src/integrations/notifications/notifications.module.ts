import { Module } from '@nestjs/common';
import { MailIntegrationModule } from './mail/mail.module';
import { TwillioModule } from './twillio/twillio.module';
import { MailIntegrationService } from './mail/services/mail.service';
import { SmsService } from './twillio/services/sms.service';

@Module({
    imports: [MailIntegrationModule, TwillioModule],
    providers: [MailIntegrationService, SmsService],
    exports: [MailIntegrationService, SmsService],
})
export class NotificationsIntegrationModule { }