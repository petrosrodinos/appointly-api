import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SendGridAdapter } from './sendgrid/sendgrid.adapter';
import { MailIntegrationService } from './services/mail.service';
import { SendgridConfig } from './sendgrid/sendgrid.config';
import { TemplateService } from './utils/templates.utils';
import { BookingEmailService } from './services/booking-email.service';
import { ChatMessageService } from './services/chat-message.service';

@Module({
    imports: [ConfigModule],
    providers: [
        MailIntegrationService,
        SendGridAdapter,
        SendgridConfig,
        TemplateService,
        BookingEmailService,
        ChatMessageService,
        Logger
    ],
    exports: [MailIntegrationService, SendGridAdapter, BookingEmailService, ChatMessageService],
})
export class MailIntegrationModule { }
