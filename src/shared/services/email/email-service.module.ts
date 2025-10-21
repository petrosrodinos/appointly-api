import { Logger, Module } from '@nestjs/common';
import { BookingEmailService } from './services/booking-email.service';
import { MailIntegrationModule } from '@/integrations/notifications/mail/mail.module';
import { TemplateService } from '@/integrations/notifications/mail/utils/templates.utils';
import { ChatMessageEmailService } from './services/chat-message-email.service';

@Module({
    imports: [MailIntegrationModule],
    providers: [BookingEmailService, ChatMessageEmailService, TemplateService, Logger],
    exports: [BookingEmailService, ChatMessageEmailService],
})
export class EmailServiceModule { }
