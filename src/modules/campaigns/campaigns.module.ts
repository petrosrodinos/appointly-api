import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { RatingsModule } from '../ratings/ratings.module';
import { EmailServiceModule } from '@/shared/services/email/email-service.module';
import { SmsServiceModule } from '@/shared/services/sms/sms-service.module';
import { AiServiceModule } from '@/shared/services/ai/ai-service.module';
@Module({
  imports: [RatingsModule, EmailServiceModule, SmsServiceModule, AiServiceModule],
  controllers: [CampaignsController],
  providers: [CampaignsService, PrismaService],
  exports: [CampaignsService],
})
export class CampaignsModule { }
