import { Module } from '@nestjs/common';
import { ProviderInfoController } from './provider-info.controller';
import { ProviderInfoModule as ProviderInfoServiceModule } from '@/shared/services/provider-info/provider-info.module';
@Module({
  imports: [ProviderInfoServiceModule],
  controllers: [ProviderInfoController],
})
export class ProviderInfoModule { }
