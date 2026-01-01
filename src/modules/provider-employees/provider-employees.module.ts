import { Module } from '@nestjs/common';
import { ProviderEmployeesService } from './provider-employees.service';
import { ProviderEmployeesController } from './provider-employees.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [DocumentsModule],
  controllers: [ProviderEmployeesController],
  providers: [ProviderEmployeesService, PrismaService],
  exports: [ProviderEmployeesService],
})
export class ProviderEmployeesModule { }
