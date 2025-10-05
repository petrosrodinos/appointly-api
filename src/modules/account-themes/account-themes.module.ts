import { Module } from '@nestjs/common';
import { AccountThemesService } from './account-themes.service';
import { AccountThemesController } from './account-themes.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AccountThemesController],
  providers: [AccountThemesService],
})
export class AccountThemesModule { }
