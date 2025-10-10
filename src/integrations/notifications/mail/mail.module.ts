import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SendGridAdapter } from './sendgrid/sendgrid.adapter';
import { MailIntegrationService } from './services/mail.service';
import { SendgridConfig } from './sendgrid/sendgrid.config';
import { TemplateService } from './utils/templates.utils';
import { BookingEmailService } from './services/booking-email.service';

@Module({
    imports: [ConfigModule],
    providers: [
        MailIntegrationService,
        SendGridAdapter,
        SendgridConfig,
        TemplateService,
        BookingEmailService,
        Logger
    ],
    exports: [MailIntegrationService, SendGridAdapter, BookingEmailService],
})
export class MailIntegrationModule { }
