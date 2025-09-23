import { Module } from '@nestjs/common';
import { ClosurePeriodService } from './closure-period.service';
import { ClosurePeriodController } from './closure-period.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ClosurePeriodController],
  providers: [ClosurePeriodService],
  exports: [ClosurePeriodService],
})
export class ClosurePeriodModule { }
