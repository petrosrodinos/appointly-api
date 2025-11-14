import { Module } from '@nestjs/common';
import { TwillioModule } from '@/integrations/notifications/twillio/twillio.module';
import { CallsController } from './calls.controller';
import { TestCallsService } from './calls.service';
@Module({
  imports: [TwillioModule],
  controllers: [CallsController],
  providers: [TestCallsService],
})
export class CallsModule { }
