import { Logger, Module } from '@nestjs/common';
import { BookingEmailService } from './services/booking-email.service';
import { MailIntegrationModule } from '@/integrations/notifications/mail/mail.module';
import { TemplateService } from '@/integrations/notifications/mail/utils/templates.utils';
import { ChatMessageEmailService } from './services/chat-message-email.service';
import { CampaignMessageEmailService } from './services/campaign-message-email.service';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { CampaignsModule } from '../campaigns/campaigns.module';

@Module({
    imports: [MailIntegrationModule, PrismaModule, CampaignsModule],
    providers: [BookingEmailService, ChatMessageEmailService, CampaignMessageEmailService, TemplateService, Logger],
    exports: [BookingEmailService, ChatMessageEmailService, CampaignMessageEmailService],
})
export class EmailServiceModule { }
