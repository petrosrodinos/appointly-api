import { Module } from '@nestjs/common';
import { ProviderInfoController } from './provider-indexing.controller';
import { ProviderIndexingModule as ProviderIndexingServiceModule } from '@/shared/services/provider-indexing/provider-indexing.module';
@Module({
  imports: [ProviderIndexingServiceModule],
  controllers: [ProviderInfoController],
  exports: [],
})
export class ProviderIndexingModule { }
