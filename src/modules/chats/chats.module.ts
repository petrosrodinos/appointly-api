import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { PrismaModule } from '../../core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { EmailServiceModule } from '@/shared/services/email/email-service.module';
import { SmsServiceModule } from '@/shared/services/sms/sms-service.module';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
import { NotificationsServiceModule } from '@/shared/services/notifications/notifications.module';
import { CreditsUsageModule } from '../credits-usage/credits-usage.module';
import { CallServiceModule } from '@/shared/services/call/call-service.module';
import { WebsocketModule } from '@/core/websocket/websocket.module';
@Module({
  imports: [PrismaModule, DocumentsModule, SmsServiceModule, EmailServiceModule, AiServiceModule, NotificationsServiceModule, CreditsUsageModule, CallServiceModule, WebsocketModule],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule { }
