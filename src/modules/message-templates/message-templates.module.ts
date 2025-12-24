import { Module } from '@nestjs/common';
import { MessageTemplatesService } from './message-templates.service';
import { MessageTemplatesController } from './message-templates.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Module({
  controllers: [MessageTemplatesController],
  providers: [MessageTemplatesService, PrismaService],
})
export class MessageTemplatesModule { }
