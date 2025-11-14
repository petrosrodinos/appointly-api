import { Module } from '@nestjs/common';
import { SmsIntegrationModule } from '@/integrations/notifications/sms/sms.module';
import { CallsController } from './calls.controller';
import { CallsService } from './calls.service';
@Module({
  imports: [SmsIntegrationModule],
  controllers: [CallsController],
  providers: [CallsService],
})
export class CallsModule { }
