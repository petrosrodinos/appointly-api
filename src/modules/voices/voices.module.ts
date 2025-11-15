import { Module } from '@nestjs/common';
import { VoicesService } from './voices.service';
import { VoicesController } from './voices.controller';
import { ElevenlabsModule } from '@/integrations/elevenlabs/elevenlabs.module';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AppCacheModule } from '@/shared/services/cache/cache.module';

@Module({
  imports: [ElevenlabsModule, PrismaModule, AppCacheModule],
  controllers: [VoicesController],
  providers: [VoicesService],
})
export class VoicesModule { }
