import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { PrismaModule } from '../../core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { EmailServiceModule } from '@/shared/services/email/email-service.module';
import { SmsServiceModule } from '@/shared/services/sms/sms-service.module';

@Module({
  imports: [PrismaModule, DocumentsModule, SmsServiceModule, EmailServiceModule],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule { }
