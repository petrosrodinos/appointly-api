import { Module } from '@nestjs/common';
import { MailIntegrationModule } from './mail/mail.module';
import { SmsIntegrationModule } from './sms/sms.module';
import { MailIntegrationService } from './mail/services/mail.service';
import { SmsIntegrationService } from './sms/services/sms.service';

@Module({
    imports: [MailIntegrationModule, SmsIntegrationModule],
    providers: [MailIntegrationService, SmsIntegrationService],
    exports: [MailIntegrationService, SmsIntegrationService],
})
export class NotificationsIntegrationModule { }