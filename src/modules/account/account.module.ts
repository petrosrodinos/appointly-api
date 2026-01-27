import { Module } from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { CreateJwtServiceModule } from '@/shared/utils/jwt/jwt.module';
import { DocumentsModule } from '../documents/documents.module';
import { ProviderAnalyticsModule } from '../provider-analytics/provider-analytics.module';
import { ProviderEmployeesModule } from '../provider-employees/provider-employees.module';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { ServicesModule } from '../services/services.module';
import { HelperDocumentsModule } from '../helper-documents/helper-documents.module';
import { ProviderIndexingModule } from '@/shared/services/provider-indexing/provider-indexing.module';
import { ImageModule } from '@/shared/services/image/image.module';

@Module({
  imports: [PrismaModule, CreateJwtServiceModule, ProviderAnalyticsModule, HelperDocumentsModule, ProviderIndexingModule, DocumentsModule, ServicesModule, StripeIntegrationModule, ProviderEmployeesModule, ImageModule],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule { }
