import { Module } from '@nestjs/common';
import { TestSmsService } from './sms.service';
import { SmsController } from './sms.controller';
import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';

@Module({
  imports: [TwillioModule],
  controllers: [SmsController],
  providers: [TestSmsService],
})
export class SmsModule { }
