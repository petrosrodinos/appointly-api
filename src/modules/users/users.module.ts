import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { HelperDocumentsModule } from '../helper-documents/helper-documents.module';
import { DocumentsModule } from '../documents/documents.module';
import { ServicesModule } from '../services/services.module';
import { StripeIntegrationModule } from '@/integrations/stripe/stripe.module';
import { ProviderIndexingModule } from '@/shared/services/provider-indexing/provider-indexing.module';
import { ProviderEmployeesModule } from '../provider-employees/provider-employees.module';
@Module({
  imports: [PrismaModule, HelperDocumentsModule, ProviderIndexingModule, DocumentsModule, ServicesModule, StripeIntegrationModule, ProviderEmployeesModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule { }
