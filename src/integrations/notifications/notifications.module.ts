import { Module } from '@nestjs/common';
import { SendgridModule } from './sendgrid/sendgrid.module';
import { TwillioModule } from './twillio/twillio.module';
import { MailService } from './sendgrid/services/mail.service';
import { SmsService } from './twillio/services/sms.service';

@Module({
    imports: [SendgridModule, TwillioModule],
    providers: [MailService, SmsService],
    exports: [MailService, SmsService],
})
export class NotificationsIntegrationModule { }