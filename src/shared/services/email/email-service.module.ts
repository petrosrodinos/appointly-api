import { Logger, Module } from '@nestjs/common';
import { BookingEmailService } from './services/booking-email.service';
import { SendgridModule } from '@/integrations/notifications/sendgrid/sendgrid.module';
import { TemplateService } from '@/integrations/notifications/sendgrid/utils/templates.utils';
import { ChatMessageEmailService } from './services/chat-message-email.service';
import { CampaignMessageEmailService } from './services/campaign-message-email.service';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { CampaignsModule } from '../campaigns/campaigns.module';

@Module({
    imports: [SendgridModule, PrismaModule, CampaignsModule],
    providers: [BookingEmailService, ChatMessageEmailService, CampaignMessageEmailService, TemplateService, Logger],
    exports: [BookingEmailService, ChatMessageEmailService, CampaignMessageEmailService],
})
export class EmailServiceModule { }
