import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { PrismaModule } from '../../core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { SmsIntegrationModule } from '@/integrations/notifications/sms/sms.module';
import { EmailServiceModule } from '@/shared/services/email/email-service.module';

@Module({
  imports: [PrismaModule, DocumentsModule, SmsIntegrationModule, EmailServiceModule],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule { }
