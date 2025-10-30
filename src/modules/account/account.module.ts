import { Module } from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { CreateJwtServiceModule } from '@/shared/utils/jwt/jwt.module';
import { DocumentsModule } from '../documents/documents.module';
import { ProviderAnalyticsModule } from '../provider-analytics/provider-analytics.module';

@Module({
  imports: [PrismaModule, CreateJwtServiceModule, DocumentsModule, ProviderAnalyticsModule],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule { }
