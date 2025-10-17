import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { PrismaModule } from '../../core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { SmsIntegrationModule } from '@/integrations/notifications/sms/sms.module';
import { MailIntegrationModule } from '@/integrations/notifications/mail/mail.module';

@Module({
  imports: [PrismaModule, DocumentsModule, SmsIntegrationModule, MailIntegrationModule],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule { }
