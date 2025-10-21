import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SendGridAdapter } from './sendgrid/sendgrid.adapter';
import { MailIntegrationService } from './services/mail.service';
import { SendgridConfig } from './sendgrid/sendgrid.config';
import { TemplateService } from './utils/templates.utils';

@Module({
    imports: [ConfigModule],
    providers: [
        MailIntegrationService,
        SendGridAdapter,
        SendgridConfig,
        TemplateService,
        Logger
    ],
    exports: [MailIntegrationService, SendGridAdapter],
})
export class MailIntegrationModule { }
