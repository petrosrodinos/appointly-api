import { Module } from '@nestjs/common';
import { ProviderEmployeesService } from './provider-employees.service';
import { ProviderEmployeesController } from './provider-employees.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Module({
  controllers: [ProviderEmployeesController],
  providers: [ProviderEmployeesService, PrismaService],
})
export class ProviderEmployeesModule { }
