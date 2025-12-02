import { Module } from '@nestjs/common';
import { CallsService } from './calls.service';
import { CallsController } from './calls.controller';
import { PrismaService } from '../../core/databases/prisma/prisma.service';


@Module({
  imports: [],
  controllers: [CallsController],
  providers: [CallsService, PrismaService, PrismaService],
})
export class CallsModule { }
