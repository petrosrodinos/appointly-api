import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SendGridAdapter } from './sendgrid/sendgrid.adapter';
import { MailService } from './services/mail.service';
import { SendgridConfig } from './sendgrid/sendgrid.config';
import { TemplateService } from './utils/templates.utils';
import { ListService } from './services/list.service';

@Module({
    imports: [ConfigModule],
    providers: [
        MailService,
        SendGridAdapter,
        SendgridConfig,
        TemplateService,
        Logger,
        ListService
    ],
    exports: [MailService, ListService],
})
export class SendgridModule { }
