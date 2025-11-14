import { Logger, Module } from '@nestjs/common';
import { TestMailService } from './mail.service';
import { MailController } from './mail.controller';
import { SendgridModule } from '@/integrations/notifications/sendgrid/sendgrid.module';

@Module({
  imports: [SendgridModule],
  controllers: [MailController],
  providers: [TestMailService, Logger],
})
export class MailModule { }
