import { Module } from '@nestjs/common';
import { FeatureFlagsService } from './feature-flags.service';
import { FeatureFlagsController } from './feature-flags.controller';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Module({
  controllers: [FeatureFlagsController],
  providers: [FeatureFlagsService, PrismaService],
})
export class FeatureFlagsModule { }
